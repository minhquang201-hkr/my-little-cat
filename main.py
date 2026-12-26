import json
import os
import sqlite3
import time
import uuid
from contextlib import contextmanager
from typing import Optional

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "game_cat.db")

app = FastAPI(title="My Little Cat Backend API", version="2.0.0")

# Cấu hình CORS middleware cho phép frontend web (localhost:8080, 127.0.0.1:8000, file://) truy cập không bị chặn
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    """Tự động khởi tạo database SQLite game_cat.db gồm 3 bảng: users, cats, wall_art và migrate cột tuổi thực tế."""
    with get_db() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                user_id TEXT PRIMARY KEY,
                username TEXT NOT NULL,
                coins INTEGER NOT NULL DEFAULT 500,
                hearts INTEGER NOT NULL DEFAULT 100,
                level INTEGER NOT NULL DEFAULT 1,
                exp INTEGER NOT NULL DEFAULT 0,
                unlocked_rooms TEXT NOT NULL DEFAULT '["living","bedroom","bathroom","garden"]',
                inventory TEXT NOT NULL DEFAULT '{}',
                minigame_progress TEXT NOT NULL DEFAULT '{"whack":{"unlocked":1,"cleared":[]},"match3":{"unlocked":1,"cleared":[]},"spot":{"unlocked":1,"cleared":[]}}'
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS cats (
                cat_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                name TEXT NOT NULL,
                breed TEXT NOT NULL,
                level INTEGER NOT NULL DEFAULT 1,
                exp INTEGER NOT NULL DEFAULT 0,
                hunger REAL NOT NULL DEFAULT 85,
                energy REAL NOT NULL DEFAULT 90,
                mood REAL NOT NULL DEFAULT 95,
                clean REAL NOT NULL DEFAULT 80,
                size_scale REAL NOT NULL DEFAULT 0.52,
                birth_timestamp INTEGER NOT NULL DEFAULT 0,
                age_days INTEGER NOT NULL DEFAULT 1,
                last_age_tick INTEGER NOT NULL DEFAULT 0,
                daily_care TEXT NOT NULL DEFAULT '{"feed":false,"drink":false,"bath":false,"sleep":false}',
                FOREIGN KEY (user_id) REFERENCES users(user_id)
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS wall_art (
                user_id TEXT PRIMARY KEY,
                active_art_id TEXT NOT NULL DEFAULT 'doraemon',
                purchased_arts TEXT NOT NULL DEFAULT '["doraemon"]',
                FOREIGN KEY (user_id) REFERENCES users(user_id)
            )
            """
        )
        # Safe migrations for existing databases
        for alter_sql in [
            "ALTER TABLE users ADD COLUMN minigame_progress TEXT NOT NULL DEFAULT '{\"whack\":{\"unlocked\":1,\"cleared\":[]},\"match3\":{\"unlocked\":1,\"cleared\":[]},\"spot\":{\"unlocked\":1,\"cleared\":[]}}'",
            "ALTER TABLE cats ADD COLUMN birth_timestamp INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE cats ADD COLUMN age_days INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE cats ADD COLUMN last_age_tick INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE cats ADD COLUMN daily_care TEXT NOT NULL DEFAULT '{\"feed\":false,\"drink\":false,\"bath\":false,\"sleep\":false}'",
        ]:
            try:
                cur.execute(alter_sql)
            except sqlite3.OperationalError:
                pass


init_db()


def compute_size_scale_by_age(age_days: int) -> float:
    """Tính tỷ lệ kích thước theo tuổi sinh học thực tế:
    1-10 ngày: 0.52 | 11-30 ngày: 0.78 | 31-90 ngày: 1.05 | >90 ngày: 1.15.
    """
    if age_days > 90:
        return 1.15
    if age_days >= 31:
        return 1.05
    if age_days >= 11:
        return 0.78
    return 0.52


def serialize_user(row: sqlite3.Row) -> dict:
    keys = row.keys()
    mg_raw = row["minigame_progress"] if "minigame_progress" in keys and row["minigame_progress"] else '{"whack":{"unlocked":1,"cleared":[]},"match3":{"unlocked":1,"cleared":[]},"spot":{"unlocked":1,"cleared":[]}}'
    return {
        "user_id": row["user_id"],
        "username": row["username"],
        "coins": row["coins"],
        "hearts": row["hearts"],
        "level": row["level"],
        "exp": row["exp"],
        "unlocked_rooms": json.loads(row["unlocked_rooms"]),
        "inventory": json.loads(row["inventory"]),
        "minigame_progress": json.loads(mg_raw),
    }


def serialize_cat(row: sqlite3.Row) -> dict:
    keys = row.keys()
    age_days = int(row["age_days"]) if "age_days" in keys and row["age_days"] else 1
    now_ms = int(time.time() * 1000)
    birth_ts = int(row["birth_timestamp"]) if "birth_timestamp" in keys and row["birth_timestamp"] else now_ms
    last_tick = int(row["last_age_tick"]) if "last_age_tick" in keys and row["last_age_tick"] else birth_ts
    daily_raw = row["daily_care"] if "daily_care" in keys and row["daily_care"] else '{"feed":false,"drink":false,"bath":false,"sleep":false}'
    return {
        "cat_id": row["cat_id"],
        "user_id": row["user_id"],
        "name": row["name"],
        "breed": row["breed"],
        "hunger": row["hunger"],
        "energy": row["energy"],
        "mood": row["mood"],
        "clean": row["clean"],
        "size_scale": compute_size_scale_by_age(age_days),
        "age_days": age_days,
        "birth_timestamp": birth_ts,
        "last_age_tick": last_tick,
        "daily_care": json.loads(daily_raw),
    }


def sync_cat_realtime_age(conn: sqlite3.Connection, cat_row: sqlite3.Row) -> bool:
    """Cập nhật tuổi theo thời gian thực (mỗi 24 giờ = +1 ngày tuổi). Trả về True nếu có sinh nhật."""
    now_ms = int(time.time() * 1000)
    day_ms = 24 * 60 * 60 * 1000
    keys = cat_row.keys()
    birth_ts = int(cat_row["birth_timestamp"]) if "birth_timestamp" in keys and cat_row["birth_timestamp"] else 0
    last_tick = int(cat_row["last_age_tick"]) if "last_age_tick" in keys and cat_row["last_age_tick"] else 0
    age_days = int(cat_row["age_days"]) if "age_days" in keys and cat_row["age_days"] else 1

    if birth_ts <= 0:
        birth_ts = now_ms
    if last_tick <= 0:
        last_tick = birth_ts

    elapsed_days = int((now_ms - last_tick) // day_ms)
    cur = conn.cursor()
    if elapsed_days > 0:
        age_days += elapsed_days
        last_tick += elapsed_days * day_ms
        new_scale = compute_size_scale_by_age(age_days)
        cur.execute(
            "UPDATE cats SET age_days = ?, birth_timestamp = ?, last_age_tick = ?, size_scale = ? WHERE cat_id = ?",
            (age_days, birth_ts, last_tick, new_scale, cat_row["cat_id"]),
        )
        return True
    elif (cat_row["birth_timestamp"] or 0) <= 0 or (cat_row["last_age_tick"] or 0) <= 0:
        cur.execute(
            "UPDATE cats SET birth_timestamp = ?, last_age_tick = ? WHERE cat_id = ?",
            (birth_ts, last_tick, cat_row["cat_id"]),
        )
    return False


def serialize_wall_art(row: sqlite3.Row) -> dict:
    return {
        "user_id": row["user_id"],
        "active_art_id": row["active_art_id"],
        "purchased_arts": json.loads(row["purchased_arts"]),
    }


def ensure_player(conn: sqlite3.Connection, user_id: str):
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            user_id TEXT PRIMARY KEY,
            username TEXT NOT NULL,
            coins INTEGER NOT NULL DEFAULT 500,
            hearts INTEGER NOT NULL DEFAULT 100,
            level INTEGER NOT NULL DEFAULT 1,
            exp INTEGER NOT NULL DEFAULT 0,
            unlocked_rooms TEXT NOT NULL DEFAULT '["living","bedroom","bathroom","garden"]',
            inventory TEXT NOT NULL DEFAULT '{}'
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS cats (
            cat_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            name TEXT NOT NULL,
            breed TEXT NOT NULL,
            level INTEGER NOT NULL DEFAULT 1,
            exp INTEGER NOT NULL DEFAULT 0,
            hunger REAL NOT NULL DEFAULT 85,
            energy REAL NOT NULL DEFAULT 90,
            mood REAL NOT NULL DEFAULT 95,
            clean REAL NOT NULL DEFAULT 80,
            size_scale REAL NOT NULL DEFAULT 0.55,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS wall_art (
            user_id TEXT PRIMARY KEY,
            active_art_id TEXT NOT NULL DEFAULT 'doraemon',
            purchased_arts TEXT NOT NULL DEFAULT '["doraemon"]',
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
        """
    )
    cur.execute("SELECT * FROM users WHERE user_id = ?", (user_id,))
    user_row = cur.fetchone()

    if not user_row:
        default_inventory = {
            "foods": {
                "kibble": 5,
                "pate": 3,
                "growth_milk": 2,
                "catnip_treat": 2,
                "salmon": 1,
            },
            "furniture": [
                "cloud_bed",
                "strawberry_bed",
                "cat_tree",
                "swan_fountain",
                "yarn_basket",
                "cardboard_box",
            ],
            "fashion": ["bell_collar"],
        }
        default_rooms = ["living", "bedroom", "bathroom", "garden"]
        cur.execute(
            """
            INSERT INTO users (user_id, username, coins, hearts, level, exp, unlocked_rooms, inventory)
            VALUES (?, ?, 500, 100, 1, 0, ?, ?)
            """,
            (user_id, "Sen Yêu Mèo", json.dumps(default_rooms), json.dumps(default_inventory)),
        )
        cat_id = f"cat_{user_id}_1"
        now_ms = int(time.time() * 1000)
        cur.execute(
            """
            INSERT INTO cats (cat_id, user_id, name, breed, level, exp, hunger, energy, mood, clean, size_scale, birth_timestamp, age_days, last_age_tick)
            VALUES (?, ?, 'Miu Miu', 'british_shorthair', 1, 0, 85, 90, 95, 80, 0.52, ?, 1, ?)
            """,
            (cat_id, user_id, now_ms, now_ms),
        )
        cur.execute(
            """
            INSERT INTO wall_art (user_id, active_art_id, purchased_arts)
            VALUES (?, 'doraemon', '["doraemon"]')
            """,
            (user_id,),
        )
    else:
        cur.execute("SELECT COUNT(*) FROM cats WHERE user_id = ?", (user_id,))
        if cur.fetchone()[0] == 0:
            cat_id = f"cat_{user_id}_1"
            now_ms = int(time.time() * 1000)
            cur.execute(
                """
                INSERT INTO cats (cat_id, user_id, name, breed, level, exp, hunger, energy, mood, clean, size_scale, birth_timestamp, age_days, last_age_tick)
                VALUES (?, ?, 'Miu Miu', 'british_shorthair', 1, 0, 85, 90, 95, 80, 0.52, ?, 1, ?)
                """,
                (cat_id, user_id, now_ms, now_ms),
            )
        cur.execute("SELECT COUNT(*) FROM wall_art WHERE user_id = ?", (user_id,))
        if cur.fetchone()[0] == 0:
            cur.execute(
                """
                INSERT INTO wall_art (user_id, active_art_id, purchased_arts)
                VALUES (?, 'doraemon', '["doraemon"]')
                """,
                (user_id,),
            )


class ActionRequest(BaseModel):
    user_id: str
    cat_id: str
    action_type: str  # 'feed', 'drink', 'pet', 'bath', 'sleep', 'catch_mouse', 'play'
    food_id: Optional[str] = None


class ShopBuyRequest(BaseModel):
    user_id: str
    item_type: str  # 'food', 'art', 'painting', 'furniture', 'fashion', 'cat'
    item_id: str
    price_coins: int = 0
    price_hearts: int = 0
    cat_name: Optional[str] = None


class RenameCatRequest(BaseModel):
    cat_id: str
    new_name: str


class SelectArtRequest(BaseModel):
    user_id: str
    art_id: str


class MinigameCompleteRequest(BaseModel):
    user_id: str
    game_id: str  # 'whack', 'match3', 'spot'
    stage: int    # 1, 2, 3
    reward_coins: int = 0
    reward_hearts: int = 0


@app.get("/")
def serve_frontend():
    index_path = os.path.join(BASE_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"status": "online", "message": "My Little Cat API is running"}


@app.get("/api/health")
def health_check():
    return {"status": "online", "db": os.path.exists(DB_PATH)}


@app.get("/api/player/{user_id}")
def get_player(user_id: str):
    with get_db() as conn:
        ensure_player(conn, user_id)
        cur = conn.cursor()
        cur.execute("SELECT * FROM cats WHERE user_id = ?", (user_id,))
        for c in cur.fetchall():
            sync_cat_realtime_age(conn, c)
        cur.execute("SELECT * FROM users WHERE user_id = ?", (user_id,))
        user_row = cur.fetchone()
        cur.execute("SELECT * FROM cats WHERE user_id = ?", (user_id,))
        cat_rows = cur.fetchall()
        cur.execute("SELECT * FROM wall_art WHERE user_id = ?", (user_id,))
        art_row = cur.fetchone()

        return {
            "user": serialize_user(user_row),
            "cats": [serialize_cat(c) for c in cat_rows],
            "wall_art": serialize_wall_art(art_row),
        }


@app.post("/api/action")
def perform_action(req: ActionRequest):
    with get_db() as conn:
        ensure_player(conn, req.user_id)
        cur = conn.cursor()

        cur.execute("SELECT * FROM users WHERE user_id = ?", (req.user_id,))
        user_row = cur.fetchone()
        cur.execute(
            "SELECT * FROM cats WHERE cat_id = ? AND user_id = ?",
            (req.cat_id, req.user_id),
        )
        cat_row = cur.fetchone()
        if not cat_row:
            cur.execute("SELECT * FROM cats WHERE user_id = ? LIMIT 1", (req.user_id,))
            cat_row = cur.fetchone()
        if not cat_row:
            raise HTTPException(status_code=404, detail="Không tìm thấy bé mèo")

        hunger = float(cat_row["hunger"])
        energy = float(cat_row["energy"])
        mood = float(cat_row["mood"])
        clean = float(cat_row["clean"])
        cat_level = int(cat_row["level"])
        cat_exp = int(cat_row["exp"])

        user_coins = int(user_row["coins"])
        user_hearts = int(user_row["hearts"])
        user_level = int(user_row["level"])
        user_exp = int(user_row["exp"])
        inventory = json.loads(user_row["inventory"])

        reward_coins = 0
        reward_hearts = 0
        exp_gain = 0
        message = "Đã chăm sóc bé mèo!"

        act = req.action_type
        if act == "feed":
            if hunger > 85:
                return {
                    "refused": True,
                    "message": f"{cat_row['name']} đã no căng (>85%), lắc đầu không ăn thêm!",
                    "user": serialize_user(user_row),
                    "cat": serialize_cat(cat_row),
                    "leveled_up": False,
                    "reward_coins": 0,
                    "reward_hearts": 0,
                }
            hunger = min(100.0, hunger + 30.0)
            mood = min(100.0, mood + 8.0)
            exp_gain = 20
            reward_coins = 10
            reward_hearts = 3
            foods = inventory.get("foods", {})
            if req.food_id and foods.get(req.food_id, 0) > 0:
                foods[req.food_id] -= 1
                inventory["foods"] = foods
            message = f"{cat_row['name']} ăn ngon miệng! (+{exp_gain} EXP, +{reward_coins} Xu)"

        elif act == "drink":
            hunger = min(100.0, hunger + 12.0)
            energy = min(100.0, energy + 15.0)
            exp_gain = 10
            reward_coins = 5
            reward_hearts = 2
            message = f"{cat_row['name']} uống nước mát lành!"

        elif act == "pet":
            mood = min(100.0, mood + 18.0)
            exp_gain = 12
            reward_coins = 8
            reward_hearts = 5
            message = f"{cat_row['name']} kêu gừ gừ sung sướng! (+{reward_hearts} Tim)"

        elif act == "bath":
            clean = 100.0
            mood = min(100.0, mood + 12.0)
            exp_gain = 22
            reward_coins = 15
            reward_hearts = 5
            message = f"{cat_row['name']} đã sạch bong kin kít, thơm tho!"

        elif act == "sleep":
            energy = min(100.0, energy + 35.0)
            exp_gain = 10
            reward_coins = 5
            message = f"{cat_row['name']} ngủ một giấc thật sâu!"

        elif act == "play":
            mood = min(100.0, mood + 20.0)
            energy = max(0.0, energy - 10.0)
            exp_gain = 18
            reward_coins = 12
            reward_hearts = 4
            message = f"{cat_row['name']} chơi đùa cực kỳ phấn khích!"

        elif act == "catch_mouse":
            mood = min(100.0, mood + 22.0)
            energy = max(0.0, energy - 12.0)
            exp_gain = 25
            reward_coins = 30
            reward_hearts = 8
            message = f"{cat_row['name']} bắt trúng chuột đồ chơi! (+{reward_coins} Xu, +{reward_hearts} Tim)"

        elif act == "puzzle_reward":
            exp_gain = 15
            reward_coins = 25
            reward_hearts = 5
            message = f"Thắng mini-game ghép hình! (+{reward_coins} Xu, +{reward_hearts} Tim)"

        else:
            exp_gain = 5
            reward_coins = 5

        sync_cat_realtime_age(conn, cat_row)
        cur.execute("SELECT * FROM cats WHERE cat_id = ?", (cat_row["cat_id"],))
        cat_row = cur.fetchone()
        keys = cat_row.keys()
        age_days = int(cat_row["age_days"]) if "age_days" in keys and cat_row["age_days"] else 1
        daily_raw = cat_row["daily_care"] if "daily_care" in keys and cat_row["daily_care"] else '{"feed":false,"drink":false,"bath":false,"sleep":false}'
        daily_care = json.loads(daily_raw)

        if act in ("feed", "drink", "bath", "sleep"):
            daily_care[act] = True

        birthday_celebration = False
        if all(daily_care.get(k, False) for k in ("feed", "drink", "bath", "sleep")):
            age_days += 1
            daily_care = {"feed": False, "drink": False, "bath": False, "sleep": False}
            birthday_celebration = True
            reward_coins += 30
            reward_hearts += 10
            message = f"🎂 Chúc mừng sinh nhật! {cat_row['name']} đã tròn {age_days} ngày tuổi! (+30 Xu, +10 Tim)"

        size_scale = compute_size_scale_by_age(age_days)

        user_coins += reward_coins
        user_hearts += reward_hearts

        now_ms = int(time.time() * 1000)
        cur.execute(
            """
            UPDATE cats
            SET hunger = ?, energy = ?, mood = ?, clean = ?, size_scale = ?, age_days = ?, daily_care = ?
            """ + (", last_age_tick = ?" if birthday_celebration else "") + """
            WHERE cat_id = ?
            """,
            (
                (hunger, energy, mood, clean, size_scale, age_days, json.dumps(daily_care), now_ms, cat_row["cat_id"])
                if birthday_celebration
                else (hunger, energy, mood, clean, size_scale, age_days, json.dumps(daily_care), cat_row["cat_id"])
            ),
        )
        cur.execute(
            """
            UPDATE users
            SET coins = ?, hearts = ?, inventory = ?
            WHERE user_id = ?
            """,
            (user_coins, user_hearts, json.dumps(inventory), req.user_id),
        )

        cur.execute("SELECT * FROM users WHERE user_id = ?", (req.user_id,))
        updated_user = cur.fetchone()
        cur.execute("SELECT * FROM cats WHERE cat_id = ?", (cat_row["cat_id"],))
        updated_cat = cur.fetchone()

        return {
            "refused": False,
            "message": message,
            "birthday_celebration": birthday_celebration,
            "reward_coins": reward_coins,
            "reward_hearts": reward_hearts,
            "user": serialize_user(updated_user),
            "cat": serialize_cat(updated_cat),
        }


@app.post("/api/shop/buy")
def buy_item(req: ShopBuyRequest):
    if req.price_coins < 0 or req.price_hearts < 0:
        raise HTTPException(status_code=400, detail="Giá vật phẩm không hợp lệ")

    with get_db() as conn:
        ensure_player(conn, req.user_id)
        cur = conn.cursor()

        cur.execute("SELECT * FROM users WHERE user_id = ?", (req.user_id,))
        user_row = cur.fetchone()
        coins = int(user_row["coins"])
        hearts = int(user_row["hearts"])
        inventory = json.loads(user_row["inventory"])

        if coins < req.price_coins:
            raise HTTPException(status_code=400, detail="Không đủ Xu vàng để mua!")
        if hearts < req.price_hearts:
            raise HTTPException(status_code=400, detail="Không đủ Trái tim yêu thương để mua!")

        coins -= req.price_coins
        hearts -= req.price_hearts

        item_type = req.item_type.lower()
        if item_type == "food":
            foods = inventory.get("foods", {})
            foods[req.item_id] = foods.get(req.item_id, 0) + 1
            inventory["foods"] = foods
        elif item_type in ("art", "painting"):
            cur.execute("SELECT * FROM wall_art WHERE user_id = ?", (req.user_id,))
            art_row = cur.fetchone()
            purchased = json.loads(art_row["purchased_arts"])
            if req.item_id not in purchased:
                purchased.append(req.item_id)
            cur.execute(
                "UPDATE wall_art SET purchased_arts = ?, active_art_id = ? WHERE user_id = ?",
                (json.dumps(purchased), req.item_id, req.user_id),
            )
        elif item_type == "furniture":
            furn = inventory.get("furniture", [])
            if req.item_id not in furn:
                furn.append(req.item_id)
            inventory["furniture"] = furn
        elif item_type == "fashion":
            fash = inventory.get("fashion", [])
            if req.item_id not in fash:
                fash.append(req.item_id)
            inventory["fashion"] = fash
        elif item_type == "cat":
            new_cat_id = f"cat_{uuid.uuid4().hex[:8]}"
            cat_name = req.cat_name or "Bé Mèo Mới"
            now_ms = int(time.time() * 1000)
            cur.execute(
                """
                INSERT INTO cats (cat_id, user_id, name, breed, level, exp, hunger, energy, mood, clean, size_scale, birth_timestamp, age_days, last_age_tick)
                VALUES (?, ?, ?, ?, 1, 0, 85, 95, 95, 90, 0.52, ?, 1, ?)
                """,
                (new_cat_id, req.user_id, cat_name, req.item_id, now_ms, now_ms),
            )

        cur.execute(
            "UPDATE users SET coins = ?, hearts = ?, inventory = ? WHERE user_id = ?",
            (coins, hearts, json.dumps(inventory), req.user_id),
        )

        cur.execute("SELECT * FROM users WHERE user_id = ?", (req.user_id,))
        updated_user = cur.fetchone()
        cur.execute("SELECT * FROM cats WHERE user_id = ?", (req.user_id,))
        updated_cats = cur.fetchall()
        cur.execute("SELECT * FROM wall_art WHERE user_id = ?", (req.user_id,))
        updated_art = cur.fetchone()

        return {
            "message": f"Mua thành công {req.item_id}!",
            "user": serialize_user(updated_user),
            "cats": [serialize_cat(c) for c in updated_cats],
            "wall_art": serialize_wall_art(updated_art),
        }


@app.post("/api/cats/rename")
def rename_cat(req: RenameCatRequest):
    clean_name = req.new_name.strip()[:24]
    if not clean_name:
        raise HTTPException(status_code=400, detail="Tên mèo không được để trống")

    with get_db() as conn:
        cur = conn.cursor()
        cur.execute("SELECT * FROM cats WHERE cat_id = ?", (req.cat_id,))
        cat_row = cur.fetchone()
        if not cat_row:
            raise HTTPException(status_code=404, detail="Không tìm thấy bé mèo")

        cur.execute("UPDATE cats SET name = ? WHERE cat_id = ?", (clean_name, req.cat_id))
        cur.execute("SELECT * FROM cats WHERE cat_id = ?", (req.cat_id,))
        updated_cat = cur.fetchone()
        return {
            "message": f"Đã đổi tên mèo thành {clean_name}!",
            "cat": serialize_cat(updated_cat),
        }


@app.post("/api/art/select")
def select_wall_art(req: SelectArtRequest):
    with get_db() as conn:
        ensure_player(conn, req.user_id)
        cur = conn.cursor()
        cur.execute("SELECT * FROM wall_art WHERE user_id = ?", (req.user_id,))
        art_row = cur.fetchone()
        purchased = json.loads(art_row["purchased_arts"])

        if req.art_id not in purchased:
            raise HTTPException(status_code=400, detail="Bạn chưa sở hữu bức tranh này")

        cur.execute(
            "UPDATE wall_art SET active_art_id = ? WHERE user_id = ?",
            (req.art_id, req.user_id),
        )
        cur.execute("SELECT * FROM wall_art WHERE user_id = ?", (req.user_id,))
        updated_art = cur.fetchone()
        return {
            "message": f"Đã treo tranh {req.art_id} lên phòng khách!",
            "wall_art": serialize_wall_art(updated_art),
        }


@app.post("/api/minigame/complete")
def complete_minigame(req: MinigameCompleteRequest):
    if req.game_id not in ("whack", "match3", "spot") or req.stage not in (1, 2, 3):
        raise HTTPException(status_code=400, detail="Thông tin minigame không hợp lệ")

    with get_db() as conn:
        ensure_player(conn, req.user_id)
        cur = conn.cursor()
        cur.execute("SELECT * FROM users WHERE user_id = ?", (req.user_id,))
        user_row = cur.fetchone()
        coins = int(user_row["coins"]) + max(0, min(500, req.reward_coins))
        hearts = int(user_row["hearts"]) + max(0, min(200, req.reward_hearts))

        keys = user_row.keys()
        mg_raw = user_row["minigame_progress"] if "minigame_progress" in keys and user_row["minigame_progress"] else '{"whack":{"unlocked":1,"cleared":[]},"match3":{"unlocked":1,"cleared":[]},"spot":{"unlocked":1,"cleared":[]}}'
        mg = json.loads(mg_raw)
        g_prog = mg.get(req.game_id, {"unlocked": 1, "cleared": []})
        if req.stage not in g_prog["cleared"]:
            g_prog["cleared"].append(req.stage)
        if req.stage >= g_prog.get("unlocked", 1) and req.stage < 3:
            g_prog["unlocked"] = req.stage + 1
        mg[req.game_id] = g_prog

        cur.execute(
            "UPDATE users SET coins = ?, hearts = ?, minigame_progress = ? WHERE user_id = ?",
            (coins, hearts, json.dumps(mg), req.user_id),
        )
        cur.execute("SELECT * FROM users WHERE user_id = ?", (req.user_id,))
        updated_user = cur.fetchone()
        return {
            "message": f"Hoàn thành màn {req.stage} (+{req.reward_coins} Xu, +{req.reward_hearts} Tim)!",
            "user": serialize_user(updated_user),
        }


@app.get("/start.html")
def serve_start_html():
    return FileResponse(os.path.join(BASE_DIR, "start.html"), media_type="text/html")


@app.get("/index.html")
def serve_index_html():
    return FileResponse(os.path.join(BASE_DIR, "index.html"), media_type="text/html")


@app.get("/start_screen.js")
def serve_start_screen_js():
    return FileResponse(os.path.join(BASE_DIR, "start_screen.js"), media_type="application/javascript")


@app.get("/xmas.js")
def serve_xmas_js():
    return FileResponse(os.path.join(BASE_DIR, "xmas.js"), media_type="application/javascript")


@app.get("/growth.js")
def serve_growth_js():
    return FileResponse(os.path.join(BASE_DIR, "growth.js"), media_type="application/javascript")


@app.get("/care_interactive.js")
def serve_care_interactive_js():
    return FileResponse(os.path.join(BASE_DIR, "care_interactive.js"), media_type="application/javascript")


@app.get("/minigames.js")
def serve_minigames_js():
    return FileResponse(os.path.join(BASE_DIR, "minigames.js"), media_type="application/javascript")


@app.get("/juice_features.js")
def serve_juice_features_js():
    return FileResponse(os.path.join(BASE_DIR, "juice_features.js"), media_type="application/javascript")


@app.get("/ui_compact.js")
def serve_ui_compact_js():
    return FileResponse(os.path.join(BASE_DIR, "ui_compact.js"), media_type="application/javascript")


@app.get("/mini_games_pack.js")
def serve_mini_games_pack_js():
    return FileResponse(os.path.join(BASE_DIR, "mini_games_pack.js"), media_type="application/javascript")


@app.get("/arcade_runner_pack.js")
def serve_arcade_runner_pack_js():
    return FileResponse(os.path.join(BASE_DIR, "arcade_runner_pack.js"), media_type="application/javascript")


@app.get("/economy_shop.js")
def serve_economy_shop_js():
    return FileResponse(os.path.join(BASE_DIR, "economy_shop.js"), media_type="application/javascript")


@app.get("/tv_music.js")
def serve_tv_music_js():
    return FileResponse(os.path.join(BASE_DIR, "tv_music.js"), media_type="application/javascript")


@app.get("/audio/{filename}")
def serve_audio_file(filename: str):
    safe_name = os.path.basename(filename)
    file_path = os.path.join(BASE_DIR, "audio", safe_name)
    if not os.path.isfile(file_path):
        raise HTTPException(status_code=404, detail="Audio file not found")
    return FileResponse(file_path, media_type="audio/mpeg")


@app.get("/cat_book.js")
def serve_cat_book_js():
    return FileResponse(os.path.join(BASE_DIR, "cat_book.js"), media_type="application/javascript")


@app.get("/feeding_interactive.js")
def serve_feeding_interactive_js():
    return FileResponse(os.path.join(BASE_DIR, "feeding_interactive.js"), media_type="application/javascript")


@app.get("/quang_statue.js")
def serve_quang_statue_js():
    return FileResponse(os.path.join(BASE_DIR, "quang_statue.js"), media_type="application/javascript")


@app.get("/cat_sprite.js")
def serve_cat_sprite_js():
    return FileResponse(os.path.join(BASE_DIR, "cat_sprite.js"), media_type="application/javascript")


@app.get("/assets/sprites/{filename}")
def serve_cat_sprite_png(filename: str):
    safe_name = os.path.basename(filename)
    file_path = os.path.join(BASE_DIR, "assets", "sprites", safe_name)
    if not os.path.isfile(file_path):
        raise HTTPException(status_code=404, detail="Sprite not found")
    return FileResponse(file_path, media_type="image/png")


@app.get("/statue_quang.png")
def serve_statue_quang_png():
    return FileResponse(os.path.join(BASE_DIR, "statue_quang.png"), media_type="image/png")


@app.get("/ongquang.png")
def serve_ongquang_png():
    return FileResponse(os.path.join(BASE_DIR, "ongquang.png"), media_type="image/png")


@app.get("/cats_100/{filename}")
def serve_cats_100_image(filename: str):
    safe_name = os.path.basename(filename)
    file_path = os.path.join(BASE_DIR, "cats_100", safe_name)
    if not os.path.isfile(file_path):
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(file_path, media_type="image/jpeg")


@app.get("/arcade_extra.js")
def serve_arcade_extra_js():
    return FileResponse(os.path.join(BASE_DIR, "arcade_extra.js"), media_type="application/javascript")


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=False)

from datetime import datetime
from typing import Dict, Any, List

from database import SessionLocal
import models


def upsert_user(db, payload: Dict[str, Any]) -> models.User:
    username = payload["username"]
    obj = db.query(models.User).filter(models.User.username == username).first()
    if obj:
        for key, value in payload.items():
            setattr(obj, key, value)
    else:
        obj = models.User(**payload)
        db.add(obj)
    db.flush()
    return obj


def upsert_data_source(db, payload: Dict[str, Any]) -> models.DataSource:
    name = payload["name"]
    obj = db.query(models.DataSource).filter(models.DataSource.name == name).first()
    if obj:
        for key, value in payload.items():
            setattr(obj, key, value)
    else:
        obj = models.DataSource(**payload)
        db.add(obj)
    db.flush()
    return obj


def upsert_dashboard(db, payload: Dict[str, Any]) -> models.Dashboard:
    title = payload["title"]
    obj = db.query(models.Dashboard).filter(models.Dashboard.title == title).first()
    if obj:
        for key, value in payload.items():
            setattr(obj, key, value)
    else:
        obj = models.Dashboard(**payload)
        db.add(obj)
    db.flush()
    return obj


def upsert_chart(db, dashboard_id: int, payload: Dict[str, Any]) -> models.Chart:
    title = payload["title"]
    obj = (
        db.query(models.Chart)
        .filter(models.Chart.dashboard_id == dashboard_id, models.Chart.title == title)
        .first()
    )
    payload_with_dashboard = {**payload, "dashboard_id": dashboard_id}
    if obj:
        for key, value in payload_with_dashboard.items():
            setattr(obj, key, value)
    else:
        obj = models.Chart(**payload_with_dashboard)
        db.add(obj)
    db.flush()
    return obj


def seed_db():
    db = SessionLocal()
    try:
        print("Seeding demo data...")

        users_payload: List[Dict[str, Any]] = [
            {
                "username": "admin",
                "hashed_password": "hashed_password_placeholder",
                "role": "admin",
                "is_active": True,
                "created_at": datetime(2025, 9, 2, 9, 20, 0),
            },
            {
                "username": "zhang_wei",
                "hashed_password": "hashed_password_placeholder",
                "role": "analyst",
                "is_active": True,
                "created_at": datetime(2025, 10, 8, 10, 15, 0),
            },
            {
                "username": "liu_na",
                "hashed_password": "hashed_password_placeholder",
                "role": "analyst",
                "is_active": True,
                "created_at": datetime(2025, 11, 14, 11, 5, 0),
            },
            {
                "username": "wang_min",
                "hashed_password": "hashed_password_placeholder",
                "role": "viewer",
                "is_active": True,
                "created_at": datetime(2025, 12, 9, 14, 10, 0),
            },
            {
                "username": "chen_hao",
                "hashed_password": "hashed_password_placeholder",
                "role": "viewer",
                "is_active": True,
                "created_at": datetime(2026, 1, 5, 15, 30, 0),
            },
            {
                "username": "sun_ying",
                "hashed_password": "hashed_password_placeholder",
                "role": "viewer",
                "is_active": False,
                "created_at": datetime(2026, 2, 3, 8, 45, 0),
            },
        ]

        users: Dict[str, models.User] = {}
        for payload in users_payload:
            users[payload["username"]] = upsert_user(db, payload)

        data_sources_payload: List[Dict[str, Any]] = [
            {
                "name": "核心业务MySQL",
                "type": "mysql",
                "status": "active",
                "created_at": datetime(2025, 9, 5, 10, 0, 0),
                "updated_at": datetime(2026, 3, 1, 9, 10, 0),
                "config": {
                    "host": "db",
                    "port": 3306,
                    "user": "root",
                    "password": "root",
                    "database": "dashboard_platform",
                },
            },
            {
                "name": "财务结算MySQL",
                "type": "mysql",
                "status": "active",
                "created_at": datetime(2025, 10, 10, 9, 15, 0),
                "updated_at": datetime(2026, 2, 26, 18, 0, 0),
                "config": {
                    "host": "db",
                    "port": 3306,
                    "user": "root",
                    "password": "root",
                    "database": "dashboard_platform",
                },
            },
            {
                "name": "供应链PostgreSQL",
                "type": "postgres",
                "status": "inactive",
                "created_at": datetime(2025, 11, 2, 9, 0, 0),
                "updated_at": datetime(2026, 1, 22, 13, 20, 0),
                "config": {
                    "host": "10.20.5.34",
                    "port": 5432,
                    "user": "sc_readonly",
                    "password": "***",
                    "database": "supply_chain",
                },
            },
            {
                "name": "仓储MongoDB",
                "type": "mongodb",
                "status": "active",
                "created_at": datetime(2025, 12, 1, 8, 30, 0),
                "updated_at": datetime(2026, 2, 12, 16, 45, 0),
                "config": {
                    "host": "10.20.8.16",
                    "port": 27017,
                    "database": "warehouse",
                    "user": "warehouse_reader",
                    "password": "***",
                },
            },
            {
                "name": "实时缓存Redis",
                "type": "redis",
                "status": "active",
                "created_at": datetime(2026, 1, 6, 15, 0, 0),
                "updated_at": datetime(2026, 3, 2, 10, 5, 0),
                "config": {
                    "host": "redis",
                    "port": 6379,
                    "database": 0,
                },
            },
            {
                "name": "电商订单开放API",
                "type": "api",
                "status": "active",
                "created_at": datetime(2026, 1, 18, 11, 40, 0),
                "updated_at": datetime(2026, 3, 5, 9, 30, 0),
                "config": {
                    "url": "https://dummyjson.com/carts",
                    "method": "GET",
                },
            },
            {
                "name": "天气数据开放API",
                "type": "api",
                "status": "inactive",
                "created_at": datetime(2026, 2, 6, 14, 25, 0),
                "updated_at": datetime(2026, 2, 20, 17, 0, 0),
                "config": {
                    "url": "https://api.open-meteo.com/v1/forecast?latitude=31.23&longitude=121.47&hourly=temperature_2m",
                    "method": "GET",
                },
            },
        ]

        data_sources: Dict[str, models.DataSource] = {}
        for payload in data_sources_payload:
            data_sources[payload["name"]] = upsert_data_source(db, payload)

        admin = users["admin"]
        mysql_primary = data_sources["核心业务MySQL"]

        dashboards_payload: List[Dict[str, Any]] = [
            {
                "title": "运营总览看板",
                "description": "跟踪用户、数据资产与平台使用趋势，适用于晨会和周例会复盘。",
                "layout": [
                    {"i": "role_dist", "x": 0, "y": 0, "w": 6, "h": 8},
                    {"i": "ds_type_dist", "x": 6, "y": 0, "w": 6, "h": 8},
                    {"i": "dashboard_trend", "x": 0, "y": 8, "w": 12, "h": 8},
                ],
                "config": {"refresh_interval_seconds": 300, "theme": "light"},
                "is_public": True,
                "created_by": admin.id,
                "created_at": datetime(2025, 12, 20, 10, 0, 0),
            },
            {
                "title": "数据资产健康度看板",
                "description": "关注数据源在线率、连接类型构成和图表建设进度。",
                "layout": [
                    {"i": "status_dist", "x": 0, "y": 0, "w": 6, "h": 8},
                    {"i": "chart_type_dist", "x": 6, "y": 0, "w": 6, "h": 8},
                    {"i": "user_status", "x": 0, "y": 8, "w": 12, "h": 8},
                ],
                "config": {"refresh_interval_seconds": 600, "theme": "light"},
                "is_public": False,
                "created_by": admin.id,
                "created_at": datetime(2026, 1, 16, 9, 30, 0),
            },
            {
                "title": "权限与审计看板",
                "description": "用于安全巡检，核对角色结构和资产变更节奏。",
                "layout": [
                    {"i": "user_role_ratio", "x": 0, "y": 0, "w": 6, "h": 8},
                    {"i": "source_update_trend", "x": 6, "y": 0, "w": 6, "h": 8},
                ],
                "config": {"refresh_interval_seconds": 900, "theme": "light"},
                "is_public": False,
                "created_by": admin.id,
                "created_at": datetime(2026, 2, 10, 15, 0, 0),
            },
        ]

        dashboards: Dict[str, models.Dashboard] = {}
        for payload in dashboards_payload:
            dashboard = upsert_dashboard(db, payload)
            dashboards[payload["title"]] = dashboard

        charts_by_dashboard: Dict[str, List[Dict[str, Any]]] = {
            "运营总览看板": [
                {
                    "title": "用户角色分布",
                    "type": "pie",
                    "data_source_id": mysql_primary.id,
                    "query": """
                        SELECT
                            CASE role
                                WHEN 'admin' THEN '管理员'
                                WHEN 'analyst' THEN '分析师'
                                ELSE '访客'
                            END AS role_name,
                            COUNT(*) AS total
                        FROM users
                        GROUP BY role_name
                        ORDER BY total DESC
                    """,
                    "config": {"nameField": "role_name", "valueField": "total"},
                    "created_at": datetime(2025, 12, 20, 10, 20, 0),
                },
                {
                    "title": "数据源类型构成",
                    "type": "pie",
                    "data_source_id": mysql_primary.id,
                    "query": """
                        SELECT
                            CASE type
                                WHEN 'mysql' THEN 'MySQL'
                                WHEN 'postgres' THEN 'PostgreSQL'
                                WHEN 'mongodb' THEN 'MongoDB'
                                WHEN 'redis' THEN 'Redis'
                                WHEN 'api' THEN 'HTTP API'
                                ELSE type
                            END AS source_type,
                            COUNT(*) AS total
                        FROM data_sources
                        GROUP BY source_type
                        ORDER BY total DESC
                    """,
                    "config": {"nameField": "source_type", "valueField": "total"},
                    "created_at": datetime(2025, 12, 20, 10, 30, 0),
                },
                {
                    "title": "看板创建趋势",
                    "type": "line",
                    "data_source_id": mysql_primary.id,
                    "query": """
                        SELECT DATE_FORMAT(created_at, '%Y-%m') AS stat_month, COUNT(*) AS total
                        FROM dashboards
                        GROUP BY stat_month
                        ORDER BY stat_month
                    """,
                    "config": {"xAxis": "stat_month", "yAxis": "total"},
                    "created_at": datetime(2025, 12, 20, 10, 40, 0),
                },
            ],
            "数据资产健康度看板": [
                {
                    "title": "数据源在线状态",
                    "type": "pie",
                    "data_source_id": mysql_primary.id,
                    "query": """
                        SELECT
                            CASE status WHEN 'active' THEN '在线' ELSE '离线' END AS status_name,
                            COUNT(*) AS total
                        FROM data_sources
                        GROUP BY status_name
                    """,
                    "config": {"nameField": "status_name", "valueField": "total"},
                    "created_at": datetime(2026, 1, 16, 10, 0, 0),
                },
                {
                    "title": "图表类型分布",
                    "type": "pie",
                    "data_source_id": mysql_primary.id,
                    "query": """
                        SELECT
                            CASE type
                                WHEN 'line' THEN '折线图'
                                WHEN 'bar' THEN '柱状图'
                                WHEN 'pie' THEN '饼图'
                                ELSE type
                            END AS chart_type,
                            COUNT(*) AS total
                        FROM charts
                        GROUP BY chart_type
                    """,
                    "config": {"nameField": "chart_type", "valueField": "total"},
                    "created_at": datetime(2026, 1, 16, 10, 10, 0),
                },
                {
                    "title": "账号启用状态",
                    "type": "bar",
                    "data_source_id": mysql_primary.id,
                    "query": """
                        SELECT
                            CASE WHEN is_active = 1 THEN '启用' ELSE '停用' END AS account_status,
                            COUNT(*) AS total
                        FROM users
                        GROUP BY account_status
                    """,
                    "config": {"xAxis": "account_status", "yAxis": "total"},
                    "created_at": datetime(2026, 1, 16, 10, 25, 0),
                },
            ],
            "权限与审计看板": [
                {
                    "title": "角色权限占比",
                    "type": "pie",
                    "data_source_id": mysql_primary.id,
                    "query": """
                        SELECT
                            CASE role
                                WHEN 'admin' THEN '管理员'
                                WHEN 'analyst' THEN '分析师'
                                ELSE '访客'
                            END AS role_name,
                            COUNT(*) AS total
                        FROM users
                        GROUP BY role_name
                        ORDER BY total DESC
                    """,
                    "config": {"nameField": "role_name", "valueField": "total"},
                    "created_at": datetime(2026, 2, 10, 15, 20, 0),
                },
                {
                    "title": "数据源新增趋势",
                    "type": "line",
                    "data_source_id": mysql_primary.id,
                    "query": """
                        SELECT DATE_FORMAT(created_at, '%Y-%m') AS stat_month, COUNT(*) AS total
                        FROM data_sources
                        GROUP BY stat_month
                        ORDER BY stat_month
                    """,
                    "config": {"xAxis": "stat_month", "yAxis": "total"},
                    "created_at": datetime(2026, 2, 10, 15, 35, 0),
                },
            ],
        }

        for dashboard_title, chart_payloads in charts_by_dashboard.items():
            dashboard = dashboards[dashboard_title]
            for chart_payload in chart_payloads:
                upsert_chart(db, dashboard.id, chart_payload)

        db.commit()
        print(
            f"Demo data seeded/updated successfully: users={len(users_payload)}, "
            f"data_sources={len(data_sources_payload)}, dashboards={len(dashboards_payload)}"
        )
    except Exception as e:
        print(f"Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    seed_db()

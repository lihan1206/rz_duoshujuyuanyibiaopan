import sqlalchemy
from sqlalchemy import create_engine, text
import requests
import json
from typing import Dict, Any

class QueryEngine:
    @staticmethod
    def test_connection(ds_type: str, config: Dict[str, Any]) -> bool:
        if ds_type == "mysql":
            try:
                # Use pymysql for MySQL connection
                url = f"mysql+pymysql://{config['user']}:{config['password']}@{config['host']}:{config['port']}/{config['database']}"
                engine = create_engine(url)
                with engine.connect() as connection:
                    connection.execute(text("SELECT 1"))
                return True
            except Exception as e:
                print(f"MySQL connection failed: {e}")
                return False
        
        elif ds_type == "api":
            try:
                method = config.get("method", "GET").upper()
                url = config["url"]
                headers = config.get("headers", {})
                params = config.get("params", {})
                
                if method == "GET":
                    response = requests.get(url, headers=headers, params=params, timeout=10)
                else:
                    response = requests.request(method, url, headers=headers, json=config.get("body", {}), timeout=10)
                
                return response.status_code < 400
            except Exception as e:
                print(f"API connection failed: {e}")
                return False
        
        # Add other data sources as needed (PostgreSQL, MongoDB, Redis)
        return False

    @staticmethod
    def execute_query(ds_type: str, config: Dict[str, Any], query: str) -> Any:
        if ds_type == "mysql":
            try:
                url = f"mysql+pymysql://{config['user']}:{config['password']}@{config['host']}:{config['port']}/{config['database']}"
                engine = create_engine(url)
                with engine.connect() as connection:
                    result = connection.execute(text(query))
                    return [dict(row._mapping) for row in result]
            except Exception as e:
                raise Exception(f"MySQL query execution failed: {e}")
        
        elif ds_type == "api":
            try:
                method = config.get("method", "GET").upper()
                url = config["url"]
                headers = config.get("headers", {})
                
                # In a real app, we might parse 'query' as params or body
                response = requests.request(method, url, headers=headers, timeout=10)
                response.raise_for_status()
                data = response.json()
                
                # Basic JSONPath-like selection if query is provided
                if query and query.startswith("$"):
                    import jsonpath_ng
                    jsonpath_expr = jsonpath_ng.parse(query)
                    matches = [match.value for match in jsonpath_expr.find(data)]
                    return matches if len(matches) > 1 else (matches[0] if matches else data)
                
                return data
            except Exception as e:
                raise Exception(f"API query execution failed: {e}")
        
        return None

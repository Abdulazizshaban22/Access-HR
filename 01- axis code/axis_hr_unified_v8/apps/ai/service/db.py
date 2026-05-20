import psycopg2

def get_pg_conn(dsn: str):
    if not dsn:
        return None
    conn = psycopg2.connect(dsn)
    conn.autocommit = True
    return conn

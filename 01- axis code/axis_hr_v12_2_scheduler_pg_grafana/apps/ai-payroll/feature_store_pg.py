from __future__ import annotations
import os
from datetime import date
from typing import Iterable
from sqlalchemy import create_engine, String, Date, Float, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg://axis:axis@postgres:5432/axis")

class Base(DeclarativeBase):
    pass

class PayrollTS(Base):
    __tablename__ = "payroll_ts"
    ds: Mapped[date] = mapped_column(Date, primary_key=True)
    total_payroll: Mapped[float] = mapped_column(Float, nullable=False)

class PayrollFeature(Base):
    __tablename__ = "payroll_features"
    employee_id: Mapped[str] = mapped_column(String(64), primary_key=True)
    month: Mapped[date] = mapped_column(Date, primary_key=True)
    gross: Mapped[float] = mapped_column(Float, nullable=False)
    net: Mapped[float] = mapped_column(Float, nullable=False)
    dept: Mapped[str | None] = mapped_column(String(64))
    overtime_hours: Mapped[float] = mapped_column(Float, default=0.0)
    absence_hours: Mapped[float] = mapped_column(Float, default=0.0)

_engine = create_engine(DATABASE_URL, echo=False, future=True)

def init_pg():
    Base.metadata.create_all(_engine)

def upsert_ts(rows: Iterable[dict]):
    from sqlalchemy.dialects.postgresql import insert as pg_insert
    with Session(_engine) as s, s.begin():
        stmt = pg_insert(PayrollTS).values(list(rows))
        stmt = stmt.on_conflict_do_update(index_elements=[PayrollTS.ds], set_={"total_payroll": stmt.excluded.total_payroll})
        s.execute(stmt)

def upsert_features(rows: Iterable[dict]):
    from sqlalchemy.dialects.postgresql import insert as pg_insert
    with Session(_engine) as s, s.begin():
        stmt = pg_insert(PayrollFeature).values(list(rows))
        stmt = stmt.on_conflict_do_update(index_elements=[PayrollFeature.employee_id, PayrollFeature.month], set_={
            "gross": stmt.excluded.gross,
            "net": stmt.excluded.net,
            "dept": stmt.excluded.dept,
            "overtime_hours": stmt.excluded.overtime_hours,
            "absence_hours": stmt.excluded.absence_hours,
        })
        s.execute(stmt)

def read_ts():
    with Session(_engine) as s:
        return s.execute(select(PayrollTS).order_by(PayrollTS.ds)).scalars().all()

def read_features():
    with Session(_engine) as s:
        return s.execute(select(PayrollFeature)).scalars().all()

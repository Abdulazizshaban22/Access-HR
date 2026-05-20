FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt
COPY service /app/service
RUN mkdir -p /app/data
EXPOSE 8000
CMD ["uvicorn","service.main:app","--host","0.0.0.0","--port","8000"]

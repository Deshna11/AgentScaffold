FROM python:3.11-slim

# Install Git and system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy requirements and install
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code and backend files
COPY src /app/src
COPY backend /app/backend

# Set PYTHONPATH
ENV PYTHONPATH=/app/src:/app

EXPOSE 8000

# Run FastAPI production server
CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]

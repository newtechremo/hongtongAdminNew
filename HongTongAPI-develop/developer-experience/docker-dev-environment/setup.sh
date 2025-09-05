#!/bin/bash

# HongTong Construction Management API - Development Environment Setup Script
# 
# This script sets up a complete local development environment for the HongTong API
# including all required services, sample data, and development tools.
#
# Usage:
#   chmod +x setup.sh
#   ./setup.sh
#
# Prerequisites:
#   - Docker and Docker Compose installed
#   - Git installed
#   - Node.js 18+ installed (optional, for local development)

set -e  # Exit on error
set -u  # Exit on undefined variable

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$(dirname "$SCRIPT_DIR")")"
ENV_FILE="$SCRIPT_DIR/.env"
DOCKER_COMPOSE_FILE="$SCRIPT_DIR/docker-compose.yml"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "\n${BLUE}================================${NC}"
    echo -e "${BLUE} $1${NC}"
    echo -e "${BLUE}================================${NC}\n"
}

# Function to check prerequisites
check_prerequisites() {
    print_header "Checking Prerequisites"
    
    # Check Docker
    if command -v docker >/dev/null 2>&1; then
        print_success "Docker is installed: $(docker --version)"
    else
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    # Check Docker Compose
    if command -v docker-compose >/dev/null 2>&1; then
        print_success "Docker Compose is installed: $(docker-compose --version)"
    elif docker compose version >/dev/null 2>&1; then
        print_success "Docker Compose (plugin) is installed: $(docker compose version)"
        # Use docker compose instead of docker-compose
        alias docker-compose='docker compose'
    else
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    # Check if Docker is running
    if docker info >/dev/null 2>&1; then
        print_success "Docker daemon is running"
    else
        print_error "Docker daemon is not running. Please start Docker first."
        exit 1
    fi
    
    # Check available disk space (minimum 5GB)
    available_space=$(df "$SCRIPT_DIR" | awk 'NR==2 {print $4}')
    if [ "$available_space" -lt 5242880 ]; then  # 5GB in KB
        print_warning "Less than 5GB of disk space available. You may encounter issues."
    else
        print_success "Sufficient disk space available"
    fi
}

# Function to create environment file
create_env_file() {
    print_header "Setting up Environment Configuration"
    
    if [ -f "$ENV_FILE" ]; then
        print_warning ".env file already exists. Backing up to .env.backup"
        cp "$ENV_FILE" "$ENV_FILE.backup"
    fi
    
    # Copy example file
    cp "$SCRIPT_DIR/.env.example" "$ENV_FILE"
    
    # Generate secure JWT secrets
    jwt_secret=$(openssl rand -hex 32)
    jwt_refresh_secret=$(openssl rand -hex 32)
    
    # Update JWT secrets in .env file
    if command -v sed >/dev/null 2>&1; then
        sed -i.bak "s/your-super-secret-jwt-key-change-this-in-production-min-32-chars/$jwt_secret/g" "$ENV_FILE"
        sed -i.bak "s/your-super-secret-refresh-key-change-this-too-min-32-chars/$jwt_refresh_secret/g" "$ENV_FILE"
        rm "$ENV_FILE.bak"
    fi
    
    print_success "Environment file created with secure JWT secrets"
    print_status "You can customize the .env file as needed"
}

# Function to create required directories
create_directories() {
    print_header "Creating Required Directories"
    
    directories=(
        "mysql/init"
        "mysql/conf.d" 
        "mongodb/init"
        "redis"
        "nginx/conf.d"
        "nginx/ssl"
        "nginx/logs"
        "postgresql/init"
        "backups"
        "logs"
    )
    
    for dir in "${directories[@]}"; do
        mkdir -p "$SCRIPT_DIR/$dir"
        print_status "Created directory: $dir"
    done
    
    print_success "All required directories created"
}

# Function to create MySQL configuration
create_mysql_config() {
    print_header "Creating MySQL Configuration"
    
    cat > "$SCRIPT_DIR/mysql/conf.d/korean.cnf" << 'EOF'
[mysqld]
# Korean character set support
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
init-connect = 'SET NAMES utf8mb4'

# Performance optimization for development
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M
max_connections = 1000
query_cache_type = 1
query_cache_size = 64M

# Logging for development
general_log = 1
general_log_file = /var/lib/mysql/mysql-general.log
slow_query_log = 1
slow_query_log_file = /var/lib/mysql/mysql-slow.log
long_query_time = 2

[client]
default-character-set = utf8mb4

[mysql]
default-character-set = utf8mb4
EOF
    
    # Create initialization script
    cat > "$SCRIPT_DIR/mysql/init/01-init-korean-support.sql" << 'EOF'
-- Initialize Korean character set support and create sample data

-- Ensure proper character set
ALTER DATABASE hongtong_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create sample construction types
CREATE TABLE IF NOT EXISTS construction_types (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '건설 유형명',
  name_korean VARCHAR(100) NOT NULL COMMENT '한국어명',
  category VARCHAR(50) NOT NULL,
  description TEXT COMMENT '설명',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Insert Korean construction types
INSERT INTO construction_types (name, name_korean, category, description) VALUES
('APARTMENT', '아파트', 'RESIDENTIAL', '공동주택 아파트 건설'),
('OFFICE_BUILDING', '오피스빌딩', 'COMMERCIAL', '업무용 빌딩 건설'),
('OFFICETEL', '오피스텔', 'MIXED', '업무와 주거 복합 건물'),
('SINGLE_HOUSE', '단독주택', 'RESIDENTIAL', '개별 단독주택 건설'),
('COMMERCIAL', '상업시설', 'COMMERCIAL', '상점, 마트 등 상업시설'),
('INDUSTRIAL', '공업시설', 'INDUSTRIAL', '공장, 창고 등 산업시설');

-- Create sample job titles
CREATE TABLE IF NOT EXISTS job_titles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  name_korean VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  description TEXT,
  required_certifications JSON,
  average_salary DECIMAL(12,2),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Insert Korean job titles
INSERT INTO job_titles (name, name_korean, category, description, required_certifications) VALUES
('SITE_MANAGER', '현장소장', 'MANAGEMENT', '건설현장 전체 관리 및 감독', JSON_ARRAY('건축기사', '건설안전기사')),
('SAFETY_MANAGER', '안전관리자', 'SAFETY', '현장 안전 관리 및 교육', JSON_ARRAY('안전관리자', '건설안전기사')),
('REBAR_WORKER', '철근공', 'CONSTRUCTION', '철근 가공 및 조립', JSON_ARRAY('철근기능사')),
('FORMWORK_CARPENTER', '형틀목공', 'CONSTRUCTION', '콘크리트 거푸집 제작 및 설치', JSON_ARRAY('건축목공기능사')),
('CONCRETE_WORKER', '콘크리트공', 'CONSTRUCTION', '콘크리트 타설 및 마감', JSON_ARRAY('콘크리트기능사')),
('PAINTER', '도장공', 'FINISHING', '건물 내외부 도장 작업', JSON_ARRAY('도장기능사')),
('ELECTRICIAN', '전기공', 'MEP', '전기 설비 설치 및 배선', JSON_ARRAY('전기기능사', '전기공사기사')),
('PLUMBER', '배관공', 'MEP', '상하수도 및 난방 배관', JSON_ARRAY('배관기능사'));

COMMIT;
EOF
    
    print_success "MySQL configuration and initialization scripts created"
}

# Function to create MongoDB initialization
create_mongodb_config() {
    print_header "Creating MongoDB Configuration"
    
    cat > "$SCRIPT_DIR/mongodb/init/01-init-collections.js" << 'EOF'
// MongoDB initialization script for HongTong API
// This script creates collections and indexes for Korean construction industry

// Switch to the application database
db = db.getSiblingDB('hongtong_docs');

// Create user for the application
db.createUser({
  user: 'hongtong_app',
  pwd: 'hongtong_app_2024',
  roles: [
    { role: 'readWrite', db: 'hongtong_docs' }
  ]
});

// Create collections with Korean-specific indexes
db.createCollection('documents');
db.documents.createIndex({ 'metadata.title': 'text', 'metadata.description': 'text' }, { default_language: 'korean' });
db.documents.createIndex({ 'metadata.tongPlaceUUID': 1, 'metadata.documentType': 1 });
db.documents.createIndex({ 'metadata.createdAt': -1 });

// Safety education collection
db.createCollection('safetyEducations');
db.safetyEducations.createIndex({ 'title': 'text', 'description': 'text' }, { default_language: 'korean' });
db.safetyEducations.createIndex({ 'tongPlaceUUID': 1, 'category': 1 });
db.safetyEducations.createIndex({ 'requiredForJobTypes': 1 });

// Announcement collection
db.createCollection('announcements');
db.announcements.createIndex({ 'title': 'text', 'content': 'text' }, { default_language: 'korean' });
db.announcements.createIndex({ 'tongPlaceUUID': 1, 'priority': -1 });
db.announcements.createIndex({ 'createdAt': -1 });

// File metadata collection
db.createCollection('fileMetadata');
db.fileMetadata.createIndex({ 'originalName': 'text', 'description': 'text' }, { default_language: 'korean' });
db.fileMetadata.createIndex({ 'tongPlaceUUID': 1, 'category': 1 });
db.fileMetadata.createIndex({ 'uploadedAt': -1 });

// Insert sample data
db.documents.insertMany([
  {
    title: '건설현장 안전관리 지침',
    description: '건설현장에서 준수해야 할 안전관리 지침서',
    documentType: 'SAFETY_GUIDELINE',
    tongPlaceUUID: 'sample-tongplace-uuid-1',
    category: 'safety',
    language: 'ko-KR',
    status: 'APPROVED',
    version: '1.0',
    metadata: {
      author: '안전관리팀',
      keywords: ['안전', '건설', '현장관리'],
      lastReviewed: new Date(),
      approvedBy: '현장소장',
      fileSize: 2048000,
      mimeType: 'application/pdf'
    },
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: '철근공사 작업계획서',
    description: '3층 철근공사에 대한 상세 작업계획서',
    documentType: 'WORK_PLAN',
    tongPlaceUUID: 'sample-tongplace-uuid-1',
    category: 'construction',
    language: 'ko-KR',
    status: 'PENDING_APPROVAL',
    version: '2.1',
    metadata: {
      author: '김철근',
      department: '건설팀',
      workArea: '3층',
      estimatedDuration: '5일',
      requiredWorkers: 8,
      lastModified: new Date()
    },
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

print('MongoDB initialization completed successfully');
EOF
    
    print_success "MongoDB initialization script created"
}

# Function to create Redis configuration
create_redis_config() {
    print_header "Creating Redis Configuration"
    
    cat > "$SCRIPT_DIR/redis/redis.conf" << 'EOF'
# Redis configuration for HongTong API development

# Basic settings
port 6379
bind 0.0.0.0
protected-mode no
timeout 0
keepalive 300

# Authentication
requirepass hongtong_redis_2024

# Memory management
maxmemory 512mb
maxmemory-policy allkeys-lru
maxmemory-samples 5

# Persistence
save 900 1
save 300 10
save 60 10000
stop-writes-on-bgsave-error yes
rdbcompression yes
rdbchecksum yes
dbfilename dump.rdb

# Append only file
appendonly yes
appendfilename "appendonly.aof"
appendfsync everysec
no-appendfsync-on-rewrite no
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb

# Logging
loglevel notice
logfile ""
syslog-enabled no

# Slow log
slowlog-log-slower-than 10000
slowlog-max-len 128

# Latency monitoring
latency-monitor-threshold 100

# Client output buffer limits
client-output-buffer-limit normal 0 0 0
client-output-buffer-limit replica 256mb 64mb 60
client-output-buffer-limit pubsub 32mb 8mb 60

# Korean-specific settings for session management
hash-max-ziplist-entries 512
hash-max-ziplist-value 64
list-max-ziplist-size -2
list-compress-depth 0
set-max-intset-entries 512
zset-max-ziplist-entries 128
zset-max-ziplist-value 64
EOF
    
    print_success "Redis configuration created"
}

# Function to create sample data scripts
create_sample_data() {
    print_header "Creating Sample Data Scripts"
    
    cat > "$SCRIPT_DIR/scripts/create-sample-data.sh" << 'EOF'
#!/bin/bash

# Create sample data for HongTong API development
echo "Creating sample data for development environment..."

# Wait for services to be ready
sleep 10

# Create sample TongPlace (Construction Site)
curl -X POST http://localhost:3000/v1/create-tong-places-transaction/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "서울 강남구 아파트 건설현장",
    "address": "서울특별시 강남구 테헤란로 123",
    "businessRegistrationNumber": "123-45-67890",
    "constructionType": "APARTMENT",
    "startDate": "2024-09-01",
    "endDate": "2025-08-31",
    "description": "15층 규모 고급 아파트 건설 프로젝트",
    "contactPerson": "김현장",
    "contactPhone": "010-1234-5678",
    "estimatedBudget": 5000000000,
    "workerCapacity": 150
  }' || echo "API not ready yet, sample data will be created later"

echo "Sample data creation script prepared"
EOF
    
    chmod +x "$SCRIPT_DIR/scripts/create-sample-data.sh"
    
    print_success "Sample data scripts created"
}

# Function to create development scripts
create_dev_scripts() {
    print_header "Creating Development Scripts"
    
    mkdir -p "$SCRIPT_DIR/scripts"
    
    # Backup script
    cat > "$SCRIPT_DIR/scripts/backup.sh" << 'EOF'
#!/bin/bash
# Backup development database and files

BACKUP_DIR="./backups/$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

echo "Creating backup in $BACKUP_DIR..."

# Backup MySQL
docker-compose exec -T mysql mysqldump -u hongtong_dev -phongtong_dev_2024 hongtong_dev > "$BACKUP_DIR/mysql_backup.sql"

# Backup MongoDB
docker-compose exec -T mongodb mongodump --host localhost --port 27017 -u hongtong_admin -p hongtong_mongo_2024 --authenticationDatabase admin --db hongtong_docs --archive > "$BACKUP_DIR/mongodb_backup.archive"

# Backup Redis
docker-compose exec -T redis redis-cli --rdb "$BACKUP_DIR/redis_backup.rdb"

# Backup MinIO data
docker-compose exec -T minio tar czf - /data > "$BACKUP_DIR/minio_backup.tar.gz"

echo "Backup completed in $BACKUP_DIR"
EOF
    
    # Restore script
    cat > "$SCRIPT_DIR/scripts/restore.sh" << 'EOF'
#!/bin/bash
# Restore development database and files

if [ -z "$1" ]; then
    echo "Usage: $0 <backup_directory>"
    exit 1
fi

BACKUP_DIR="$1"

if [ ! -d "$BACKUP_DIR" ]; then
    echo "Backup directory $BACKUP_DIR does not exist"
    exit 1
fi

echo "Restoring from $BACKUP_DIR..."

# Restore MySQL
if [ -f "$BACKUP_DIR/mysql_backup.sql" ]; then
    docker-compose exec -T mysql mysql -u hongtong_dev -phongtong_dev_2024 hongtong_dev < "$BACKUP_DIR/mysql_backup.sql"
    echo "MySQL restored"
fi

# Restore MongoDB
if [ -f "$BACKUP_DIR/mongodb_backup.archive" ]; then
    docker-compose exec -T mongodb mongorestore --host localhost --port 27017 -u hongtong_admin -p hongtong_mongo_2024 --authenticationDatabase admin --archive < "$BACKUP_DIR/mongodb_backup.archive"
    echo "MongoDB restored"
fi

echo "Restore completed"
EOF
    
    # Reset script
    cat > "$SCRIPT_DIR/scripts/reset.sh" << 'EOF'
#!/bin/bash
# Reset development environment

echo "Resetting development environment..."
echo "This will remove all data. Are you sure? (y/N)"
read -r response

if [[ "$response" =~ ^[Yy]$ ]]; then
    docker-compose down -v
    docker-compose up -d
    echo "Environment reset completed"
else
    echo "Reset cancelled"
fi
EOF
    
    # Logs script
    cat > "$SCRIPT_DIR/scripts/logs.sh" << 'EOF'
#!/bin/bash
# View logs for all services or specific service

if [ -z "$1" ]; then
    echo "Showing logs for all services..."
    docker-compose logs -f --tail=50
else
    echo "Showing logs for $1..."
    docker-compose logs -f --tail=50 "$1"
fi
EOF
    
    # Make all scripts executable
    chmod +x "$SCRIPT_DIR/scripts"/*.sh
    
    print_success "Development scripts created"
}

# Function to start services
start_services() {
    print_header "Starting Development Services"
    
    cd "$SCRIPT_DIR"
    
    print_status "Pulling latest Docker images..."
    docker-compose pull
    
    print_status "Starting core services..."
    docker-compose up -d mysql mongodb redis minio mailhog adminer
    
    print_status "Waiting for services to be ready..."
    sleep 30
    
    # Check service health
    services=("mysql" "mongodb" "redis" "minio" "mailhog" "adminer")
    for service in "${services[@]}"; do
        if docker-compose ps "$service" | grep -q "Up"; then
            print_success "$service is running"
        else
            print_warning "$service may not be ready yet"
        fi
    done
    
    print_status "All services started. Use 'docker-compose ps' to check status."
}

# Function to setup MinIO buckets
setup_minio() {
    print_header "Setting up MinIO Storage"
    
    print_status "Waiting for MinIO to be ready..."
    sleep 10
    
    # Create default bucket using MinIO client
    docker run --rm --network "${PWD##*/}_hongtong_network" -it \
        -e MC_HOST_minio=http://hongtong_minio:hongtong_minio_2024@minio:9000 \
        minio/mc:latest sh -c "
        mc mb minio/hongtong-files --ignore-existing &&
        mc policy set public minio/hongtong-files &&
        echo 'MinIO bucket created successfully'
    " || print_warning "MinIO setup may need manual configuration"
    
    print_success "MinIO storage configured"
}

# Function to print service information
print_service_info() {
    print_header "Development Environment Ready"
    
    echo -e "${GREEN}🎉 HongTong API Development Environment is ready!${NC}\n"
    
    echo -e "${BLUE}Service URLs:${NC}"
    echo -e "  📊 Adminer (Database):     http://localhost:8080"
    echo -e "  📧 MailHog (Email):        http://localhost:8025"
    echo -e "  🗄️  MinIO (S3 Storage):    http://localhost:9001"
    echo -e "  🔍 Elasticsearch (Optional): http://localhost:9200"
    echo -e "  📈 Kibana (Optional):      http://localhost:5601"
    
    echo -e "\n${BLUE}Database Connections:${NC}"
    echo -e "  🐬 MySQL:    localhost:3306 (hongtong_dev/hongtong_dev_2024)"
    echo -e "  🍃 MongoDB:  localhost:27017 (hongtong_admin/hongtong_mongo_2024)"
    echo -e "  ⚡ Redis:    localhost:6379 (password: hongtong_redis_2024)"
    
    echo -e "\n${BLUE}Default Login Credentials:${NC}"
    echo -e "  Adminer: Server=mysql, User=hongtong_dev, Password=hongtong_dev_2024"
    echo -e "  MinIO: User=hongtong_minio, Password=hongtong_minio_2024"
    
    echo -e "\n${BLUE}Useful Commands:${NC}"
    echo -e "  docker-compose ps                    # Check service status"
    echo -e "  docker-compose logs <service>        # View service logs"
    echo -e "  docker-compose restart <service>     # Restart a service"
    echo -e "  docker-compose down                  # Stop all services"
    echo -e "  ./scripts/backup.sh                  # Backup all data"
    echo -e "  ./scripts/reset.sh                   # Reset environment"
    
    echo -e "\n${YELLOW}Next Steps:${NC}"
    echo -e "  1. Configure your application to use the .env file"
    echo -e "  2. Run your HongTong API server with: npm run start:dev"
    echo -e "  3. Import the Postman collection from /developer-experience/postman/"
    echo -e "  4. Test the API endpoints using the provided documentation"
    
    echo -e "\n${GREEN}Happy coding! 🚀${NC}"
}

# Function to handle errors
cleanup_on_error() {
    print_error "An error occurred during setup. Cleaning up..."
    docker-compose down >/dev/null 2>&1 || true
    exit 1
}

# Main execution
main() {
    print_header "HongTong API Development Environment Setup"
    
    # Set up error handling
    trap cleanup_on_error ERR
    
    # Check if already set up
    if [ -f "$ENV_FILE" ] && docker-compose ps | grep -q "Up"; then
        print_warning "Development environment appears to be already set up."
        echo "Do you want to:"
        echo "1. Continue with current setup"
        echo "2. Reset and start fresh"
        echo "3. Exit"
        read -rp "Choose an option (1-3): " choice
        
        case $choice in
            1) print_service_info; exit 0 ;;
            2) print_status "Resetting environment..."; docker-compose down -v ;;
            3) exit 0 ;;
            *) print_error "Invalid choice"; exit 1 ;;
        esac
    fi
    
    # Run setup steps
    check_prerequisites
    create_directories
    create_env_file
    create_mysql_config
    create_mongodb_config
    create_redis_config
    create_dev_scripts
    create_sample_data
    start_services
    setup_minio
    
    # Final status
    print_service_info
}

# Run main function
main "$@"
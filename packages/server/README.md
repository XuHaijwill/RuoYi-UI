# RBAC 权限管理系统

```mysql
docker pull mysql:8.4.5

mkdir -p /mnt/mysql/data
mkdir -p /mnt/mysql/conf

docker run -d --name mysql-8.4.5 -p 3306:3306 -e TZ=Asia/Shanghai -e MYSQL_ROOT_PASSWORD=123456 -v /mnt/mysql/data:/var/lib/mysql -v /mnt/mysql/conf:/etc/mysql/conf.d mysql:8.4.5

docker ps


```
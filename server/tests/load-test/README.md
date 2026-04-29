
# 会议预约系统并发测试指南

本目录包含用于测试会议预约系统并发性能的测试脚本。

## 测试工具

我们使用 [Artillery](https://www.artillery.io/) 进行并发测试，它是一个强大的负载测试工具，可以模拟多个并发用户。

## 安装 Artillery

我们推荐使用 Docker Desktop 运行 Artillery，这样可以避免本地安装配置的问题。

### 前置要求

- 已安装 [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Docker Desktop 正在运行

### 使用 Docker 运行 Artillery

无需单独安装 Artillery，直接使用 Docker 镜像运行测试：

```bash
docker run --rm -v D:/huiyi/server/tests/load-test:/scripts artilleryio/artillery:latest run /scripts/reservation-load-test.yml
```


## 测试配置说明

`reservation-load-test.yml` 文件定义了并发测试的配置，包括：

1. **测试阶段**：
   - 预热阶段：10个虚拟用户，持续30秒
   - 正常负载：50个虚拟用户，持续60秒
   - 峰值负载：100个虚拟用户，持续30秒
   - 稳定负载：20个虚拟用户，持续60秒

2. **测试场景**：
   - 登录获取令牌
   - 获取会议室列表
   - 创建预约（使用随机会议室ID和时间段）

## 运行测试

1. 确保您的服务器正在运行（默认端口为3001）

2. 运行测试：

```bash
docker run --rm -v D:/huiyi/server/tests/load-test:/scripts artilleryio/artillery:latest run /scripts/reservation-load-test.yml
```


## 测试结果解读

测试完成后，Artillery会显示以下关键指标：

- **响应时间**：请求的平均、最小和最大响应时间
- **请求成功率**：成功请求占总请求的百分比
- **错误率**：失败请求占总请求的百分比
- **吞吐量**：每秒处理的请求数（RPS）
- **延迟百分位数**：不同百分位数的响应时间（p50, p95, p99）

## 测试注意事项

1. 测试使用的是现有的admin123账号进行登录，无需创建额外账号
2. 测试会创建真实的预约记录，建议在测试环境中运行
3. 可以根据需要调整测试配置中的虚拟用户数量和持续时间
4. 测试中的时间段是动态生成的，可能会与现有预约冲突，导致部分请求失败

## 自定义测试

您可以根据需要修改 `reservation-load-test.yml` 文件，例如：

- 调整虚拟用户数量和持续时间
- 添加更多的测试场景
- 修改请求参数
- 更改测试目标URL（如果服务器不在localhost:3001）

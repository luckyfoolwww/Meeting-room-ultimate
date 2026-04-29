import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Progress, Table, Tag, Timeline, Spin } from 'antd';
import { 
  CalendarOutlined, 
  TeamOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined,
  RiseOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';

interface StatisticsData {
  roomStats: {
    total: number;
    available: number;
    maintenance: number;
    usageRate: number;
  };
  reservationStats: {
    today: number;
    statusDistribution: Array<{
      status: string;
      count: number;
    }>;
  };
  roomUsage: Array<{
    roomId: number;
    roomName: string;
    location: string;
    count: number;
  }>;
  trend: Array<{
    date: string;
    count: number;
  }>;
  recentReservations: Array<{
    id: number;
    title: string;
    startTime: string;
    endTime: string;
    status: string;
    user: {
      id: number;
      name: string;
    };
    meetingRoom: {
      id: number;
      name: string;
    };
  }>;
}

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StatisticsData | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await axios.get('/api/statistics');
      setStats(response.data);
    } catch (error) {
      console.error('获取统计数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'orange',
      approved: 'green',
      rejected: 'red',
      cancelled: 'default',
      completed: 'blue'
    };
    return colorMap[status] || 'default';
  };

  const getStatusText = (status: string) => {
    const textMap: Record<string, string> = {
      pending: '待审批',
      approved: '已批准',
      rejected: '已拒绝',
      cancelled: '已取消',
      completed: '已完成'
    };
    return textMap[status] || status;
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const statusChartData = stats.reservationStats.statusDistribution.map(item => ({
    name: getStatusText(item.status),
    value: item.count
  }));

  const roomUsageColumns = [
    {
      title: '会议室',
      dataIndex: 'roomName',
      key: 'roomName',
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '预约次数',
      dataIndex: 'count',
      key: 'count',
      sorter: (a: any, b: any) => a.count - b.count,
      defaultSortOrder: 'descend' as const,
    },
  ];

  const recentReservationsColumns = [
    {
      title: '会议主题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '会议室',
      dataIndex: ['meetingRoom', 'name'],
      key: 'room',
    },
    {
      title: '预约人',
      dataIndex: ['user', 'name'],
      key: 'user',
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      key: 'startTime',
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
    },
  ];

  const isMobile = window.innerWidth < 768;

  return (
    <div style={{ padding: isMobile ? '12px' : '24px' }}>
      <div style={{ 
        marginBottom: isMobile ? '20px' : '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <h2 style={{ 
          margin: 0,
          fontSize: isMobile ? 20 : 24,
          fontWeight: 600,
          color: 'var(--text-primary)'
        }}>
          数据统计看板
        </h2>
        <div style={{ 
          fontSize: 14,
          color: 'var(--text-tertiary)'
        }}>
          {dayjs().format('YYYY年MM月DD日')}
        </div>
      </div>

      {/* 顶部统计卡片 */}
      <Row gutter={[isMobile ? 12 : 20, isMobile ? 12 : 20]} style={{ marginBottom: isMobile ? '20px' : '28px' }}>
        <Col xs={12} sm={6}>
          <Card 
            bodyStyle={{ 
              padding: isMobile ? '16px' : '24px',
              background: 'linear-gradient(135deg, rgba(82, 196, 26, 0.05) 0%, rgba(82, 196, 26, 0.02) 100%)',
              borderRadius: 12
            }}
            style={{ 
              background: 'linear-gradient(135deg, rgba(82, 196, 26, 0.05) 0%, rgba(82, 196, 26, 0.02) 100%)',
              border: '1px solid rgba(82, 196, 26, 0.1)'
            }}
          >
            <Statistic
              title="会议室总数"
              value={stats.roomStats.total}
              prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ 
                color: '#52c41a', 
                fontSize: isMobile ? 24 : 28,
                fontWeight: 600
              }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card 
            bodyStyle={{ 
              padding: isMobile ? '16px' : '24px',
              background: 'linear-gradient(135deg, rgba(24, 144, 255, 0.05) 0%, rgba(24, 144, 255, 0.02) 100%)',
              borderRadius: 12
            }}
            style={{ 
              background: 'linear-gradient(135deg, rgba(24, 144, 255, 0.05) 0%, rgba(24, 144, 255, 0.02) 100%)',
              border: '1px solid rgba(24, 144, 255, 0.1)'
            }}
          >
            <Statistic
              title="可用会议室"
              value={stats.roomStats.available}
              prefix={<CheckCircleOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ 
                color: '#1890ff', 
                fontSize: isMobile ? 24 : 28,
                fontWeight: 600
              }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card 
            bodyStyle={{ 
              padding: isMobile ? '16px' : '24px',
              background: 'linear-gradient(135deg, rgba(114, 46, 209, 0.05) 0%, rgba(114, 46, 209, 0.02) 100%)',
              borderRadius: 12
            }}
            style={{ 
              background: 'linear-gradient(135deg, rgba(114, 46, 209, 0.05) 0%, rgba(114, 46, 209, 0.02) 100%)',
              border: '1px solid rgba(114, 46, 209, 0.1)'
            }}
          >
            <Statistic
              title="今日预约"
              value={stats.reservationStats.today}
              prefix={<CalendarOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ 
                color: '#722ed1', 
                fontSize: isMobile ? 24 : 28,
                fontWeight: 600
              }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card 
            bodyStyle={{ 
              padding: isMobile ? '16px' : '24px',
              background: 'linear-gradient(135deg, rgba(207, 19, 34, 0.05) 0%, rgba(207, 19, 34, 0.02) 100%)',
              borderRadius: 12
            }}
            style={{ 
              background: 'linear-gradient(135deg, rgba(207, 19, 34, 0.05) 0%, rgba(207, 19, 34, 0.02) 100%)',
              border: '1px solid rgba(207, 19, 34, 0.1)'
            }}
          >
            <Statistic
              title="会议室使用率"
              value={Number(stats.roomStats.usageRate)}
              suffix="%"
              prefix={<RiseOutlined style={{ color: '#cf1322' }} />}
              valueStyle={{ 
                color: '#cf1322', 
                fontSize: isMobile ? 24 : 28,
                fontWeight: 600
              }}
            />
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={[isMobile ? 8 : 16, isMobile ? 8 : 16]} style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <Col xs={24} md={12}>
          <Card title="预约趋势（最近7天）" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <ResponsiveContainer width="100%" height={isMobile ? 200 : 300}>
              <LineChart data={stats.trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: isMobile ? 10 : 12 }} />
                <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#8884d8" name="预约数" strokeWidth={isMobile ? 1.5 : 2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="预约状态分布" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <ResponsiveContainer width="100%" height={isMobile ? 200 : 300}>
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry: any) => `${entry.name} ${(entry.percent * 100).toFixed(0)}%`}
                  outerRadius={isMobile ? 60 : 80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* 会议室使用排行 */}
      <Row gutter={[isMobile ? 8 : 16, isMobile ? 8 : 16]} style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <Col xs={24}>
          <Card title="会议室使用排行" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <Table
              columns={roomUsageColumns}
              dataSource={stats.roomUsage}
              rowKey="roomId"
              pagination={false}
              size={isMobile ? 'small' : 'middle'}
              scroll={{ x: isMobile ? 400 : undefined }}
            />
          </Card>
        </Col>
      </Row>

      {/* 最近预约动态 */}
      <Row gutter={[isMobile ? 8 : 16, isMobile ? 8 : 16]}>
        <Col xs={24}>
          <Card title="最近预约动态" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <Table
              columns={recentReservationsColumns}
              dataSource={stats.recentReservations}
              rowKey="id"
              pagination={false}
              size={isMobile ? 'small' : 'middle'}
              scroll={{ x: isMobile ? 600 : undefined }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;

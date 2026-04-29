import React, { useState, useEffect } from 'react';
import { Card, Row, Col, DatePicker, Button, Spin, Statistic, Table, Space, message } from 'antd';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs, { Dayjs } from 'dayjs';
import { useAuth } from '../contexts/AuthContext';
import type { ColumnsType } from 'antd/es/table';

const { RangePicker } = DatePicker;

interface ReportData {
  summary: {
    total: number;
    avgDuration: string;
    startDate: string;
    endDate: string;
  };
  byDepartment: Array<{
    department: string;
    count: number;
  }>;
  byHour: Array<{
    hour: string;
    count: number;
  }>;
  byRoom: Array<{
    name: string;
    count: number;
    totalDuration: number;
    avgDuration: string;
  }>;
  byWeekday: Array<{
    day: string;
    count: number;
  }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658'];

const AnalysisReport: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs]>([
    dayjs().subtract(30, 'day'),
    dayjs()
  ]);
  const { user } = useAuth();
  const isMobile = window.innerWidth < 768;

  useEffect(() => {
    fetchReport();
  }, [dateRange]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/statistics/report', {
        params: {
          startDate: dateRange[0].format('YYYY-MM-DD'),
          endDate: dateRange[1].format('YYYY-MM-DD')
        }
      });
      setReportData(response.data);
    } catch (error) {
      message.error('获取分析报告失败');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!reportData) return;

    // 创建CSV内容
    let csv = '部门使用统计\n部门,预约次数\n';
    reportData.byDepartment.forEach(item => {
      csv += `${item.department},${item.count}\n`;
    });

    csv += '\n会议室使用统计\n会议室,预约次数,平均时长(小时)\n';
    reportData.byRoom.forEach(item => {
      csv += `${item.name},${item.count},${item.avgDuration}\n`;
    });

    csv += '\n时段使用统计\n时段,预约次数\n';
    reportData.byHour.forEach(item => {
      csv += `${item.hour},${item.count}\n`;
    });

    csv += '\n星期使用统计\n星期,预约次数\n';
    reportData.byWeekday.forEach(item => {
      csv += `${item.day},${item.count}\n`;
    });

    // 下载CSV文件
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `预约分析报告_${dateRange[0].format('YYYY-MM-DD')}_至_${dateRange[1].format('YYYY-MM-DD')}.csv`;
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  const departmentColumns: ColumnsType<any> = [
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: '预约次数',
      dataIndex: 'count',
      key: 'count',
      sorter: (a, b) => a.count - b.count,
    },
  ];

  const roomColumns: ColumnsType<any> = [
    {
      title: '会议室',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '预约次数',
      dataIndex: 'count',
      key: 'count',
      sorter: (a, b) => a.count - b.count,
    },
    {
      title: '平均时长(小时)',
      dataIndex: 'avgDuration',
      key: 'avgDuration',
      sorter: (a, b) => parseFloat(a.avgDuration) - parseFloat(b.avgDuration),
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!reportData) {
    return null;
  }

  return (
    <div style={{ padding: isMobile ? '12px' : '24px' }}>
      <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <h2 style={{ marginBottom: isMobile ? '16px' : '24px', fontSize: isMobile ? 18 : 20 }}>预约使用分析报告</h2>
        <Space wrap>
          <RangePicker
            value={dateRange}
            onChange={(dates) => {
              if (dates && dates[0] && dates[1]) {
                setDateRange([dates[0], dates[1]]);
              }
            }}
            size={isMobile ? 'small' : 'middle'}
          />
          <Button 
            type="primary" 
            icon={<DownloadOutlined />} 
            onClick={handleExport}
            size={isMobile ? 'small' : 'middle'}
          >
            导出报告
          </Button>
          <Button 
            icon={<PrinterOutlined />} 
            onClick={handlePrint}
            size={isMobile ? 'small' : 'middle'}
          >
            打印
          </Button>
        </Space>
      </div>

      {/* 汇总统计 */}
      <Row gutter={[isMobile ? 8 : 16, isMobile ? 8 : 16]} style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <Col xs={12} sm={6}>
          <Card bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <Statistic
              title="总预约次数"
              value={reportData.summary.total}
              valueStyle={{ fontSize: isMobile ? 20 : 24 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <Statistic
              title="平均时长"
              value={parseFloat(reportData.summary.avgDuration)}
              suffix="小时"
              precision={2}
              valueStyle={{ fontSize: isMobile ? 20 : 24 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <Statistic
              title="开始日期"
              value={reportData.summary.startDate}
              valueStyle={{ fontSize: isMobile ? 16 : 20 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <Statistic
              title="结束日期"
              value={reportData.summary.endDate}
              valueStyle={{ fontSize: isMobile ? 16 : 20 }}
            />
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={[isMobile ? 8 : 16, isMobile ? 8 : 16]} style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <Col xs={24} md={12}>
          <Card title="部门使用统计" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <ResponsiveContainer width="100%" height={isMobile ? 200 : 300}>
              <PieChart>
                <Pie
                  data={reportData.byDepartment}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry: any) => `${entry.department} ${(entry.percent * 100).toFixed(0)}%`}
                  outerRadius={isMobile ? 60 : 80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {reportData.byDepartment.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="时段使用统计" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <ResponsiveContainer width="100%" height={isMobile ? 200 : 300}>
              <BarChart data={reportData.byHour}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" tick={{ fontSize: isMobile ? 10 : 12 }} />
                <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[isMobile ? 8 : 16, isMobile ? 8 : 16]} style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <Col xs={24} md={12}>
          <Card title="星期使用统计" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <ResponsiveContainer width="100%" height={isMobile ? 200 : 300}>
              <LineChart data={reportData.byWeekday}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fontSize: isMobile ? 10 : 12 }} />
                <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#8884d8" strokeWidth={isMobile ? 1.5 : 2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="会议室使用统计" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <ResponsiveContainer width="100%" height={isMobile ? 200 : 300}>
              <BarChart data={reportData.byRoom}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: isMobile ? 10 : 12 }} />
                <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" name="预约次数" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* 表格区域 */}
      <Row gutter={[isMobile ? 8 : 16, isMobile ? 8 : 16]}>
        <Col xs={24} md={12}>
          <Card title="部门使用详情" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <Table
              columns={departmentColumns}
              dataSource={reportData.byDepartment}
              rowKey="department"
              pagination={false}
              size={isMobile ? 'small' : 'middle'}
              scroll={{ x: isMobile ? 300 : undefined }}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="会议室使用详情" bodyStyle={{ padding: isMobile ? '12px' : '24px' }}>
            <Table
              columns={roomColumns}
              dataSource={reportData.byRoom}
              rowKey="name"
              pagination={false}
              size={isMobile ? 'small' : 'middle'}
              scroll={{ x: isMobile ? 400 : undefined }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AnalysisReport;

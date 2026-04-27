import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  DatePicker,
  TimePicker,
  Select,
  message,
  Tag,
  Card,
  Row,
  Col
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  CheckOutlined,
  CloseOutlined,
  StopOutlined
} from '@ant-design/icons';
import axios from 'axios';
import dayjs, { Dayjs } from 'dayjs';
import { useAuth } from '../contexts/AuthContext';
import type { ColumnsType } from 'antd/es/table';

const { TextArea } = Input;
const { RangePicker } = DatePicker;
const { Option } = Select;

interface Reservation {
  id: number;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed';
  user: {
    id: number;
    name: string;
    email: string;
  };
  meetingRoom: {
    id: number;
    name: string;
    location: string;
  };
  approver?: {
    id: number;
    name: string;
  };
  approvalComment?: string;
}

const Reservations: React.FC = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [approvalModalVisible, setApprovalModalVisible] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [approvingReservation, setApprovingReservation] = useState<Reservation | null>(null);
  const [form] = Form.useForm();
  const [approvalForm] = Form.useForm();
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    status: undefined as string | undefined,
    meetingRoomId: undefined as number | undefined,
  });

  const isAdminOrManager = user?.role === 'admin' || user?.role === 'manager';

  useEffect(() => {
    fetchReservations();
    fetchRooms();
  }, [filters]);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.status) params.status = filters.status;
      if (filters.meetingRoomId) params.meetingRoomId = filters.meetingRoomId;

      const response = await axios.get('/api/reservations', { params });
      setReservations(response.data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取预约列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      const response = await axios.get('/api/meeting-rooms', { params: { status: 'available' } });
      setRooms(response.data);
    } catch (error) {
      console.error('获取会议室列表失败:', error);
    }
  };

  const handleCreate = () => {
    setEditingReservation(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Reservation) => {
    setEditingReservation(record);
    form.setFieldsValue({
      meetingRoomId: record.meetingRoom.id,
      title: record.title,
      description: record.description,
      startTime: dayjs(record.startTime),
      endTime: dayjs(record.endTime),
    });
    setModalVisible(true);
  };

  const handleApprove = (record: Reservation) => {
    setApprovingReservation(record);
    approvalForm.resetFields();
    setApprovalModalVisible(true);
  };

  const handleCancel = async (id: number) => {
    try {
      await axios.patch(`/api/reservations/${id}/cancel`);
      message.success('取消成功');
      fetchReservations();
    } catch (error: any) {
      message.error(error.response?.data?.message || '取消失败');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const { startTime, endTime, date } = values;
      
      // 合并日期和时间
      const startDateTime = dayjs(date).hour(startTime.hour()).minute(startTime.minute()).second(0);
      const endDateTime = dayjs(date).hour(endTime.hour()).minute(endTime.minute()).second(0);

      const payload = {
        meetingRoomId: values.meetingRoomId,
        title: values.title,
        description: values.description,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
      };

      if (editingReservation) {
        await axios.put(`/api/reservations/${editingReservation.id}`, payload);
        message.success('更新成功');
      } else {
        await axios.post('/api/reservations', payload);
        message.success('预约成功');
      }
      setModalVisible(false);
      fetchReservations();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleApprovalSubmit = async (values: { approved: boolean; comment?: string }) => {
    try {
      if (!approvingReservation) return;

      await axios.patch(`/api/reservations/${approvingReservation.id}/approve`, values);
      message.success('审批成功');
      setApprovalModalVisible(false);
      fetchReservations();
    } catch (error: any) {
      message.error(error.response?.data?.message || '审批失败');
    }
  };

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      pending: { color: 'processing', text: '待审批' },
      approved: { color: 'success', text: '已批准' },
      rejected: { color: 'error', text: '已拒绝' },
      cancelled: { color: 'default', text: '已取消' },
      completed: { color: 'default', text: '已完成' },
    };
    const statusInfo = statusMap[status] || { color: 'default', text: status };
    return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
  };

  const columns: ColumnsType<Reservation> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '会议主题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '会议室',
      key: 'meetingRoom',
      render: (_, record) => `${record.meetingRoom.name} (${record.meetingRoom.location})`,
    },
    {
      title: '预约人',
      key: 'user',
      render: (_, record) => record.user.name,
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      key: 'startTime',
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '结束时间',
      dataIndex: 'endTime',
      key: 'endTime',
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_, record) => (
        <Space size="middle">
          {(user?.id === record.user.id || isAdminOrManager) && 
           record.status !== 'cancelled' && 
           record.status !== 'completed' && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          )}
          {isAdminOrManager && record.status === 'pending' && (
            <Button
              type="link"
              icon={<CheckOutlined />}
              onClick={() => handleApprove(record)}
            >
              审批
            </Button>
          )}
          {user?.id === record.user.id && 
           record.status !== 'cancelled' && 
           record.status !== 'completed' && (
            <Button
              type="link"
              danger
              icon={<StopOutlined />}
              onClick={() => handleCancel(record.id)}
            >
              取消
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="预约管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新建预约
          </Button>
        }
      >
        <Space direction="vertical" style={{ width: '100%', marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={6}>
              <Select
                placeholder="状态筛选"
                style={{ width: '100%' }}
                value={filters.status}
                onChange={(value) => setFilters({ ...filters, status: value })}
                allowClear
              >
                <Option value="pending">待审批</Option>
                <Option value="approved">已批准</Option>
                <Option value="rejected">已拒绝</Option>
                <Option value="cancelled">已取消</Option>
              </Select>
            </Col>
            <Col span={6}>
              <Select
                placeholder="会议室筛选"
                style={{ width: '100%' }}
                value={filters.meetingRoomId}
                onChange={(value) => setFilters({ ...filters, meetingRoomId: value })}
                allowClear
              >
                {rooms.map(room => (
                  <Option key={room.id} value={room.id}>{room.name}</Option>
                ))}
              </Select>
            </Col>
          </Row>
        </Space>

        <Table
          columns={columns}
          dataSource={reservations}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title={editingReservation ? '编辑预约' : '新建预约'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="meetingRoomId"
            label="会议室"
            rules={[{ required: true, message: '请选择会议室' }]}
          >
            <Select placeholder="请选择会议室">
              {rooms.map(room => (
                <Option key={room.id} value={room.id}>
                  {room.name} - {room.location} (容量: {room.capacity}人)
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="title"
            label="会议主题"
            rules={[{ required: true, message: '请输入会议主题' }]}
          >
            <Input placeholder="请输入会议主题" />
          </Form.Item>

          <Form.Item
            name="description"
            label="会议描述"
          >
            <TextArea rows={3} placeholder="请输入会议描述" />
          </Form.Item>

          <Form.Item
            name="date"
            label="日期"
            rules={[{ required: true, message: '请选择日期' }]}
          >
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="startTime"
                label="开始时间"
                rules={[{ required: true, message: '请选择开始时间' }]}
              >
                <TimePicker style={{ width: '100%' }} format="HH:mm" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endTime"
                label="结束时间"
                rules={[{ required: true, message: '请选择结束时间' }]}
              >
                <TimePicker style={{ width: '100%' }} format="HH:mm" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <Modal
        title="审批预约"
        open={approvalModalVisible}
        onCancel={() => setApprovalModalVisible(false)}
        onOk={() => approvalForm.submit()}
      >
        {approvingReservation && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>会议主题：</strong>{approvingReservation.title}</p>
            <p><strong>会议室：</strong>{approvingReservation.meetingRoom.name}</p>
            <p><strong>预约人：</strong>{approvingReservation.user.name}</p>
            <p><strong>时间：</strong>
              {dayjs(approvingReservation.startTime).format('YYYY-MM-DD HH:mm')} - 
              {dayjs(approvingReservation.endTime).format('YYYY-MM-DD HH:mm')}
            </p>
          </div>
        )}
        <Form
          form={approvalForm}
          layout="vertical"
          onFinish={handleApprovalSubmit}
        >
          <Form.Item
            name="approved"
            label="审批结果"
            rules={[{ required: true, message: '请选择审批结果' }]}
          >
            <Select placeholder="请选择审批结果">
              <Option value={true}>批准</Option>
              <Option value={false}>拒绝</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="comment"
            label="审批意见"
          >
            <TextArea rows={3} placeholder="请输入审批意见（可选）" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Reservations;


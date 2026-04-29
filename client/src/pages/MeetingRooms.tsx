import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Tag,
  Card,
  Row,
  Col,
  Popconfirm,
  Image,
  Descriptions,
  Empty,
  Badge
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  TeamOutlined,
  EnvironmentOutlined,
  ToolOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  AppstoreOutlined,
  TableOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import type { ColumnsType } from 'antd/es/table';

const { TextArea } = Input;
const { Option } = Select;

interface MeetingRoom {
  id: number;
  name: string;
  capacity: number;
  location: string;
  facilities?: string;
  description?: string;
  status: 'available' | 'maintenance' | 'unavailable';
  imageUrl?: string;
}

const MeetingRooms: React.FC = () => {
  const [rooms, setRooms] = useState<MeetingRoom[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRoom, setEditingRoom] = useState<MeetingRoom | null>(null);
  const [form] = Form.useForm();
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    status: undefined as string | undefined,
    minCapacity: undefined as number | undefined,
    search: ''
  });
  const [viewMode, setViewMode] = useState<'table' | 'card'>('card');

  const isAdminOrManager = user?.role === 'admin' || user?.role === 'manager';

  useEffect(() => {
    fetchRooms();
  }, [filters]);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.status) params.status = filters.status;
      if (filters.minCapacity) params.minCapacity = filters.minCapacity;
      if (filters.search) params.search = filters.search;

      const response = await axios.get('/api/meeting-rooms', { params });
      setRooms(response.data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取会议室列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingRoom(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: MeetingRoom) => {
    setEditingRoom(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await axios.delete(`/api/meeting-rooms/${id}`);
      message.success('删除成功');
      fetchRooms();
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingRoom) {
        await axios.put(`/api/meeting-rooms/${editingRoom.id}`, values);
        message.success('更新成功');
      } else {
        await axios.post('/api/meeting-rooms', values);
        message.success('创建成功');
      }
      setModalVisible(false);
      fetchRooms();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const getStatusInfo = (status: string) => {
    const statusMap: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
      available: { 
        color: 'success', 
        text: '可用',
        icon: <CheckCircleOutlined />
      },
      maintenance: { 
        color: 'warning', 
        text: '维修中',
        icon: <WarningOutlined />
      },
      unavailable: { 
        color: 'error', 
        text: '不可用',
        icon: <CloseCircleOutlined />
      },
    };
    return statusMap[status] || { color: 'default', text: status, icon: null };
  };

  const getStatusTag = (status: string) => {
    const statusInfo = getStatusInfo(status);
    return (
      <Badge 
        status={statusInfo.color as any} 
        text={
          <span>
            {statusInfo.icon} {statusInfo.text}
          </span>
        } 
      />
    );
  };

  const columns: ColumnsType<MeetingRoom> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '会议室名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '容量',
      dataIndex: 'capacity',
      key: 'capacity',
      render: (capacity: number) => `${capacity}人`,
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '设施',
      dataIndex: 'facilities',
      key: 'facilities',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="middle">
          {isAdminOrManager && (
            <>
              <Button
                type="link"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              >
                编辑
              </Button>
              {user?.role === 'admin' && (
                <Popconfirm
                  title="确定要删除这个会议室吗？"
                  onConfirm={() => handleDelete(record.id)}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button type="link" danger icon={<DeleteOutlined />}>
                    删除
                  </Button>
                </Popconfirm>
              )}
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="会议室管理"
        extra={
          isAdminOrManager && (
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              新建会议室
            </Button>
          )
        }
      >
        <Space direction="vertical" style={{ width: '100%', marginBottom: 16 }}>
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} sm={12} md={6}>
              <Input
                placeholder="搜索会议室名称、位置..."
                prefix={<SearchOutlined />}
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                allowClear
                size="large"
              />
            </Col>
            <Col xs={12} sm={6} md={4}>
              <Select
                placeholder="状态筛选"
                style={{ width: '100%' }}
                value={filters.status}
                onChange={(value) => setFilters({ ...filters, status: value })}
                allowClear
                size="large"
              >
                <Option value="available">可用</Option>
                <Option value="maintenance">维修中</Option>
                <Option value="unavailable">不可用</Option>
              </Select>
            </Col>
            <Col xs={12} sm={6} md={4}>
              <InputNumber
                placeholder="最小容量"
                style={{ width: '100%' }}
                min={1}
                value={filters.minCapacity}
                onChange={(value) => setFilters({ ...filters, minCapacity: value || undefined })}
                size="large"
              />
            </Col>
            <Col xs={24} sm={24} md={10} style={{ textAlign: 'right' }}>
              <Button.Group>
                <Button
                  type={viewMode === 'card' ? 'primary' : 'default'}
                  icon={<AppstoreOutlined />}
                  onClick={() => setViewMode('card')}
                >
                  卡片
                </Button>
                <Button
                  type={viewMode === 'table' ? 'primary' : 'default'}
                  icon={<TableOutlined />}
                  onClick={() => setViewMode('table')}
                >
                  表格
                </Button>
              </Button.Group>
            </Col>
          </Row>
        </Space>

        {viewMode === 'table' ? (
          <Table
            columns={columns}
            dataSource={rooms}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        ) : (
          <Row gutter={[16, 16]}>
            {loading ? (
              <Col span={24} style={{ textAlign: 'center', padding: '40px' }}>
                <Empty description="加载中..." />
              </Col>
            ) : rooms.length === 0 ? (
              <Col span={24} style={{ textAlign: 'center', padding: '40px' }}>
                <Empty description="暂无会议室数据" />
              </Col>
            ) : (
              rooms.map((room) => {
                const statusInfo = getStatusInfo(room.status);
                return (
                  <Col key={room.id} xs={24} sm={12} lg={8} xl={6}>
                    <Card
                      hoverable
                      style={{
                        height: '100%',
                        borderRadius: '8px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        transition: 'all 0.3s',
                      }}
                      bodyStyle={{ padding: '20px' }}
                      actions={
                        isAdminOrManager
                          ? [
                              <Button
                                key="edit"
                                type="text"
                                icon={<EditOutlined />}
                                onClick={() => handleEdit(room)}
                              >
                                编辑
                              </Button>,
                              user?.role === 'admin' && (
                                <Popconfirm
                                  key="delete"
                                  title="确定要删除这个会议室吗？"
                                  onConfirm={() => handleDelete(room.id)}
                                  okText="确定"
                                  cancelText="取消"
                                >
                                  <Button
                                    type="text"
                                    danger
                                    icon={<DeleteOutlined />}
                                  >
                                    删除
                                  </Button>
                                </Popconfirm>
                              ),
                            ].filter(Boolean)
                          : undefined
                      }
                    >
                      <div style={{ marginBottom: '16px' }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '12px',
                          }}
                        >
                          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                            {room.name}
                          </h3>
                          <Tag color={statusInfo.color} icon={statusInfo.icon}>
                            {statusInfo.text}
                          </Tag>
                        </div>
                      </div>

                      <Descriptions column={1} size="small">
                        <Descriptions.Item
                          label={
                            <span>
                              <TeamOutlined /> 容量
                            </span>
                          }
                        >
                          <strong style={{ fontSize: '16px', color: '#1890ff' }}>
                            {room.capacity}人
                          </strong>
                        </Descriptions.Item>
                        <Descriptions.Item
                          label={
                            <span>
                              <EnvironmentOutlined /> 位置
                            </span>
                          }
                        >
                          {room.location}
                        </Descriptions.Item>
                        {room.facilities && (
                          <Descriptions.Item
                            label={
                              <span>
                                <ToolOutlined /> 设施
                              </span>
                            }
                          >
                            <div
                              style={{
                                maxHeight: '60px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                fontSize: '12px',
                                color: '#666',
                              }}
                            >
                              {room.facilities}
                            </div>
                          </Descriptions.Item>
                        )}
                        {room.description && (
                          <Descriptions.Item label="描述">
                            <div
                              style={{
                                maxHeight: '40px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                fontSize: '12px',
                                color: '#666',
                              }}
                            >
                              {room.description}
                            </div>
                          </Descriptions.Item>
                        )}
                      </Descriptions>
                    </Card>
                  </Col>
                );
              })
            )}
          </Row>
        )}
      </Card>

      <Modal
        title={editingRoom ? '编辑会议室' : '新建会议室'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={window.innerWidth < 768 ? '95%' : 600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="会议室名称"
            rules={[{ required: true, message: '请输入会议室名称' }]}
          >
            <Input placeholder="请输入会议室名称" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="capacity"
                label="容量（人）"
                rules={[{ required: true, message: '请输入容量' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入容量" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="状态"
                rules={[{ required: true, message: '请选择状态' }]}
              >
                <Select placeholder="请选择状态">
                  <Option value="available">可用</Option>
                  <Option value="maintenance">维修中</Option>
                  <Option value="unavailable">不可用</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="location"
            label="位置"
            rules={[{ required: true, message: '请输入位置' }]}
          >
            <Input placeholder="请输入位置" />
          </Form.Item>

          <Form.Item
            name="facilities"
            label="设施"
          >
            <TextArea rows={3} placeholder="请输入设施信息（如：投影仪、白板、WiFi等）" />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea rows={3} placeholder="请输入会议室描述" />
          </Form.Item>

          <Form.Item
            name="imageUrl"
            label="图片URL"
          >
            <Input placeholder="请输入图片URL" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MeetingRooms;


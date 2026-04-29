import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Space, Tag, Tabs } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, HomeOutlined, LockOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const Profile: React.FC = () => {
  const [form] = Form.useForm();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      form.setFieldsValue(user);
    }
  }, [user, form]);

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      await axios.put(`/api/users/${user?.id}`, values);
      message.success('更新成功');
      // 重新获取用户信息（如果需要）
    } catch (error: any) {
      message.error(error.response?.data?.message || '更新失败');
    } finally {
      setLoading(false);
    }
  };

  const getRoleName = (role: string) => {
    const roleMap: Record<string, string> = {
      admin: '管理员',
      manager: '管理者',
      user: '普通用户',
    };
    return roleMap[role] || role;
  };

  const handlePasswordChange = async (values: any) => {
    setLoading(true);
    try {
      await axios.put('/api/auth/change-password', values);
      message.success('密码修改成功，请重新登录');
      // 清空密码表单
      passwordForm.resetFields();
    } catch (error: any) {
      message.error(error.response?.data?.message || '修改密码失败');
    } finally {
      setLoading(false);
    }
  };

  const [passwordForm] = Form.useForm();

  return (
    <Card title="个人资料">
      <Tabs
        defaultActiveKey="profile"
        items={[
          {
            key: 'profile',
            label: '基本信息',
            children: (
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                style={{ maxWidth: 600 }}
              >
                <Form.Item label="用户名">
                  <Input prefix={<UserOutlined />} value={user?.username} disabled />
                </Form.Item>

                <Form.Item
                  name="email"
                  label="邮箱"
                  rules={[
                    { required: true, message: '请输入邮箱' },
                    { type: 'email', message: '请输入有效的邮箱地址' }
                  ]}
                >
                  <Input prefix={<MailOutlined />} placeholder="请输入邮箱" />
                </Form.Item>

                <Form.Item
                  name="name"
                  label="姓名"
                  rules={[{ required: true, message: '请输入姓名' }]}
                >
                  <Input prefix={<UserOutlined />} placeholder="请输入姓名" />
                </Form.Item>

                <Form.Item label="角色">
                  <Tag color="blue">{getRoleName(user?.role || '')}</Tag>
                </Form.Item>

                <Form.Item
                  name="department"
                  label="部门"
                >
                  <Input prefix={<HomeOutlined />} placeholder="请输入部门" />
                </Form.Item>

                <Form.Item
                  name="phone"
                  label="手机号"
                >
                  <Input prefix={<PhoneOutlined />} placeholder="请输入手机号" />
                </Form.Item>

                <Form.Item>
                  <Space>
                    <Button type="primary" htmlType="submit" loading={loading}>
                      保存
                    </Button>
                  </Space>
                </Form.Item>
              </Form>
            )
          },
          {
            key: 'password',
            label: '修改密码',
            children: (
              <Form
                form={passwordForm}
                layout="vertical"
                onFinish={handlePasswordChange}
                style={{ maxWidth: 600 }}
              >
                <Form.Item
                  name="currentPassword"
                  label="当前密码"
                  rules={[{ required: true, message: '请输入当前密码' }]}
                >
                  <Input.Password prefix={<LockOutlined />} placeholder="请输入当前密码" />
                </Form.Item>

                <Form.Item
                  name="newPassword"
                  label="新密码"
                  rules={[
                    { required: true, message: '请输入新密码' },
                    { min: 6, message: '密码长度不能少于6位' }
                  ]}
                >
                  <Input.Password prefix={<LockOutlined />} placeholder="请输入新密码" />
                </Form.Item>

                <Form.Item
                  name="confirmPassword"
                  label="确认新密码"
                  dependencies={['newPassword']}
                  rules={[
                    { required: true, message: '请再次输入新密码' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('newPassword') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('两次输入的密码不一致'));
                      }
                    })
                  ]}
                >
                  <Input.Password prefix={<LockOutlined />} placeholder="请再次输入新密码" />
                </Form.Item>

                <Form.Item>
                  <Space>
                    <Button type="primary" htmlType="submit" loading={loading}>
                      修改密码
                    </Button>
                  </Space>
                </Form.Item>
              </Form>
            )
          }
        ]}
      />
    </Card>
  );
};

export default Profile;


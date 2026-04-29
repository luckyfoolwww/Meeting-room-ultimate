import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Card, Tabs, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, HomeOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, register, resetPassword } = useAuth();

  const onLogin = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.username, values.password);
      navigate('/');
    } catch (error) {
      // 错误已在AuthContext中处理
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async (values: any) => {
    setLoading(true);
    try {
      await register(values);
      navigate('/');
    } catch (error) {
      // 错误已在AuthContext中处理
    } finally {
      setLoading(false);
    }
  };

  const onResetPassword = async (values: { username: string; newPassword: string }) => {
    setLoading(true);
    try {
      await resetPassword(values.username, values.newPassword);
    } catch (error) {
      // 错误已在AuthContext中处理
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <Card 
        style={{ 
          width: 440,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
          borderRadius: 16,
          border: 'none',
          backdropFilter: 'blur(10px)',
          background: 'rgba(255, 255, 255, 0.98)',
          position: 'relative',
          zIndex: 1
        }}
      >
        <div style={{ 
          textAlign: 'center', 
          marginBottom: 32,
          paddingTop: 8
        }}>
          <div style={{
            width: 72,
            height: 72,
            margin: '0 auto 20px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
          }}>
            <HomeOutlined style={{ fontSize: 36, color: '#fff' }} />
          </div>
          <h1 style={{ 
            margin: 0,
            fontSize: 26,
            fontWeight: 700,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: 8
          }}>
            会议预约系统
          </h1>
          <p style={{ 
            color: 'var(--text-secondary)',
            fontSize: 14,
            margin: 0
          }}>
            智能化会议厅预约与管理平台
          </p>
        </div>
        <Tabs
          defaultActiveKey="login"
          centered
          items={[
            {
              key: 'login',
              label: '登录',
              children: (
                <Form
                  name="login"
                  onFinish={onLogin}
                  autoComplete="off"
                  size="large"
                  style={{ marginTop: 24 }}
                >
                  <Form.Item
                    name="username"
                    rules={[{ required: true, message: '请输入用户名' }]}
                  >
                    <Input 
                      prefix={<UserOutlined style={{ color: '#667eea' }} />} 
                      placeholder="用户名"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    rules={[{ required: true, message: '请输入密码' }]}
                  >
                    <Input.Password 
                      prefix={<LockOutlined style={{ color: '#667eea' }} />} 
                      placeholder="密码"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      block 
                      loading={loading}
                      style={{ 
                        height: 44,
                        borderRadius: 8,
                        fontWeight: 500,
                        fontSize: 16
                      }}
                    >
                      登录
                    </Button>
                  </Form.Item>
                </Form>
              ),
            },
            {
              key: 'register',
              label: '注册',
              children: (
                <Form
                  name="register"
                  onFinish={onRegister}
                  autoComplete="off"
                  size="large"
                  style={{ marginTop: 24 }}
                >
                  <Form.Item
                    name="username"
                    rules={[{ required: true, message: '请输入用户名' }]}
                  >
                    <Input 
                      prefix={<UserOutlined style={{ color: '#667eea' }} />} 
                      placeholder="用户名"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    rules={[
                      { required: true, message: '请输入邮箱' },
                      { type: 'email', message: '请输入有效的邮箱地址' }
                    ]}
                  >
                    <Input 
                      prefix={<MailOutlined style={{ color: '#667eea' }} />} 
                      placeholder="邮箱"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item
                    name="name"
                    rules={[{ required: true, message: '请输入姓名' }]}
                  >
                    <Input 
                      prefix={<UserOutlined style={{ color: '#667eea' }} />} 
                      placeholder="姓名"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    rules={[
                      { required: true, message: '请输入密码' },
                      { min: 6, message: '密码长度至少6位' }
                    ]}
                  >
                    <Input.Password 
                      prefix={<LockOutlined style={{ color: '#667eea' }} />} 
                      placeholder="密码（至少6位）"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item name="department">
                    <Input 
                      prefix={<HomeOutlined style={{ color: '#667eea' }} />} 
                      placeholder="部门（可选）"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item name="phone">
                    <Input 
                      prefix={<PhoneOutlined style={{ color: '#667eea' }} />} 
                      placeholder="手机号（可选）"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      block 
                      loading={loading}
                      style={{ 
                        height: 44,
                        borderRadius: 8,
                        fontWeight: 500,
                        fontSize: 16
                      }}
                    >
                      注册
                    </Button>
                  </Form.Item>
                </Form>
              ),
            },
            {
              key: 'reset-password',
              label: '重置密码',
              children: (
                <Form
                  name="reset-password"
                  onFinish={onResetPassword}
                  autoComplete="off"
                  size="large"
                  style={{ marginTop: 24 }}
                >
                  <Form.Item
                    name="username"
                    rules={[{ required: true, message: '请输入用户名' }]}
                  >
                    <Input 
                      prefix={<UserOutlined style={{ color: '#667eea' }} />} 
                      placeholder="用户名"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item
                    name="newPassword"
                    rules={[
                      { required: true, message: '请输入新密码' },
                      { min: 6, message: '密码长度至少6位' }
                    ]}
                  >
                    <Input.Password 
                      prefix={<LockOutlined style={{ color: '#667eea' }} />} 
                      placeholder="新密码（至少6位）"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item
                    name="confirmPassword"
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
                    <Input.Password 
                      prefix={<LockOutlined style={{ color: '#667eea' }} />} 
                      placeholder="确认新密码"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      block 
                      loading={loading}
                      style={{ 
                        height: 44,
                        borderRadius: 8,
                        fontWeight: 500,
                        fontSize: 16
                      }}
                    >
                      重置密码
                    </Button>
                  </Form.Item>
                </Form>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default Login;


import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout as AntLayout, Menu, Avatar, Dropdown, Button, Space, Drawer } from 'antd';
import {
  CalendarOutlined,
  HomeOutlined,
  UnorderedListOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  BarChartOutlined,
  TeamOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import type { MenuProps } from 'antd';

const { Header, Sider, Content } = AntLayout;

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  // 检测是否为移动设备
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setCollapsed(true);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '数据看板',
    },
    {
      key: '/meeting-rooms',
      icon: <HomeOutlined />,
      label: '会议室管理',
    },
    {
      key: '/reservations',
      icon: <UnorderedListOutlined />,
      label: '预约管理',
    },
    {
      key: '/calendar',
      icon: <CalendarOutlined />,
      label: '日历视图',
    },
    {
      key: '/analysis-report',
      icon: <BarChartOutlined />,
      label: '分析报告',
    },
    ...(user?.role === 'admin' || user?.role === 'manager' ? [{
      key: '/users',
      icon: <TeamOutlined />,
      label: '用户管理',
    }] : []),
  ];

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleUserMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') {
      logout();
      navigate('/login');
    } else if (key === 'profile') {
      navigate('/profile');
    }
  };

  const toggleDrawer = () => {
    setDrawerVisible(!drawerVisible);
  };

  const getRoleName = (role: string) => {
    const roleMap: Record<string, string> = {
      admin: '管理员',
      manager: '管理者',
      user: '普通用户',
    };
    return roleMap[role] || role;
  };

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      {/* 桌面端侧边栏 */}
      {!isMobile && (
        <Sider 
          trigger={null} 
          collapsible 
          collapsed={collapsed} 
          theme="light" 
          width={220}
          collapsedWidth={80}
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            zIndex: 10,
            background: 'var(--bg-primary)',
            boxShadow: '2px 0 8px rgba(0, 0, 0, 0.04)',
            overflow: 'auto'
          }}
        >
          <div style={{ 
            height: 70, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            borderBottom: '1px solid var(--border-color)',
            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ 
                margin: 0, 
                fontSize: collapsed ? 20 : 22, 
                fontWeight: 700,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                {collapsed ? '会议' : '会议预约'}
              </h2>
              {!collapsed && (
                <p style={{ 
                  margin: 0, 
                  fontSize: 12, 
                  color: 'var(--text-tertiary)',
                  marginTop: 4
                }}>
                  智能化管理系统
                </p>
              )}
            </div>
          </div>
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{ 
              borderRight: 0,
              paddingTop: 16,
              background: 'transparent'
            }}
          />
        </Sider>
      )}
      
      {/* 移动端抽屉菜单 */}
      <Drawer
        title={
          <div style={{ 
            display: 'flex', 
            alignItems: 'center',
            gap: 12
          }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: 20,
              fontWeight: 600
            }}>
              会
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>会议预约系统</div>
              <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>智能化管理系统</div>
            </div>
          </div>
        }
        placement="left"
        onClose={toggleDrawer}
        open={isMobile && drawerVisible}
        bodyStyle={{ padding: 0 }}
        width={280}
      >
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={(item) => {
            handleMenuClick(item);
            setDrawerVisible(false);
          }}
          style={{ borderRight: 0 }}
        />
      </Drawer>
      
      <AntLayout style={{ marginLeft: isMobile ? 0 : (collapsed ? 80 : 200) }}>
        <Header style={{ 
          padding: isMobile ? '0 16px' : '0 24px', 
          background: '#fff', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 9,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <Button
            type="text"
            icon={isMobile ? <UnorderedListOutlined /> : (collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />)}
            onClick={isMobile ? toggleDrawer : () => setCollapsed(!collapsed)}
            style={{ fontSize: 16, width: isMobile ? 48 : 64, height: isMobile ? 48 : 64 }}
          />
          <Dropdown menu={{ items: userMenuItems, onClick: handleUserMenuClick }} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} />
              {!isMobile && (
                <div>
                  <div>{user?.name}</div>
                  <div style={{ fontSize: 12, color: '#999' }}>{getRoleName(user?.role || '')}</div>
                </div>
              )}
            </Space>
          </Dropdown>
        </Header>
        <Content style={{ 
          margin: isMobile ? '12px' : '24px 16px', 
          padding: isMobile ? 16 : 24, 
          background: '#fff', 
          minHeight: 280,
          borderRadius: isMobile ? 0 : 8
        }}>
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;


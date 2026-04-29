import React, { useState, useEffect } from 'react';
import { Calendar as AntCalendar, Card, Select, Tag, Modal, List, Empty, Tabs, Timeline, Button, Space, Alert } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import axios from 'axios';
import { CalendarOutlined, ClockCircleOutlined, UserOutlined, AppstoreOutlined } from '@ant-design/icons';

const { Option } = Select;

interface Reservation {
  id: number;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  status: string;
  user: {
    name: string;
  };
  meetingRoom: {
    id: number;
    name: string;
    location: string;
  };
}

const Calendar: React.FC = () => {
  const [rooms, setRooms] = useState<any[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [modalVisible, setModalVisible] = useState(false);
  const [dateReservations, setDateReservations] = useState<Reservation[]>([]);
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline'>('calendar');

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [selectedDate]);

  const fetchRooms = async () => {
    try {
      const response = await axios.get('/api/meeting-rooms');
      setRooms(response.data);
    } catch (error) {
      console.error('获取会议室列表失败:', error);
    }
  };

  const fetchReservations = async () => {
    try {
      const startDate = selectedDate.startOf('month').startOf('week');
      const endDate = selectedDate.endOf('month').endOf('week');

      // 获取所有会议室的预约数据（不过滤会议室）
      const response = await axios.get('/api/reservations/calendar', {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      });
      
      // 过滤掉已结束的预约（结束时间已过当前时间）
      const now = dayjs();
      const activeReservations = response.data.filter((reservation: Reservation) => {
        const endTime = dayjs(reservation.endTime);
        return endTime.isAfter(now);
      });
      
      setReservations(activeReservations);
    } catch (error) {
      console.error('获取预约数据失败:', error);
    }
  };

  const getDateReservations = (date: Dayjs) => {
    const now = dayjs();
    return reservations.filter((reservation) => {
      const start = dayjs(reservation.startTime);
      const end = dayjs(reservation.endTime);
      // 只显示未结束的预约
      if (end.isBefore(now)) {
        return false;
      }
      return date.isSame(start, 'day') || 
             date.isSame(end, 'day') || 
             (date.isAfter(start, 'day') && date.isBefore(end, 'day'));
    });
  };

  const dateCellRender = (value: Dayjs) => {
    const dateReservations = getDateReservations(value);
    if (dateReservations.length === 0) return null;

    return (
      <div>
        {dateReservations.slice(0, 2).map((reservation) => (
          <div
            key={reservation.id}
            style={{
              fontSize: '12px',
              margin: '2px 0',
              padding: '2px 4px',
              background: reservation.status === 'approved' ? '#52c41a' : '#1890ff',
              color: '#fff',
              borderRadius: '2px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              cursor: 'pointer',
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleDateClick(value);
            }}
            title={`${reservation.meetingRoom.name} - ${reservation.title}`}
          >
            {dayjs(reservation.startTime).format('HH:mm')} {reservation.meetingRoom.name} - {reservation.title}
          </div>
        ))}
        {dateReservations.length > 2 && (
          <div
            style={{
              fontSize: '12px',
              color: '#1890ff',
              cursor: 'pointer',
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleDateClick(value);
            }}
          >
            还有 {dateReservations.length - 2} 个预约...
          </div>
        )}
      </div>
    );
  };

  const handleDateClick = (date: Dayjs) => {
    const dateReservations = getDateReservations(date);
    setDateReservations(dateReservations);
    setModalVisible(true);
  };

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      pending: { color: 'processing', text: '待审批' },
      approved: { color: 'success', text: '已批准' },
      rejected: { color: 'error', text: '已拒绝' },
      cancelled: { color: 'default', text: '已取消' },
    };
    const statusInfo = statusMap[status] || { color: 'default', text: status };
    return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
  };

  // 生成时间轴数据（8:00-22:00，每30分钟一个时间段）
  const generateTimeSlots = () => {
    const slots: Array<{ time: string; hour: number; minute: number }> = [];
    for (let hour = 8; hour < 22; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        slots.push({
          time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
          hour,
          minute
        });
      }
    }
    return slots;
  };

  // 获取指定日期和时间段的预约
  const getReservationsForTimeSlot = (date: Dayjs, hour: number, minute: number) => {
    const slotStart = date.hour(hour).minute(minute).second(0).millisecond(0);
    const slotEnd = date.hour(hour).minute(minute + 30).second(0).millisecond(0);
    const now = dayjs();
    
    return reservations.filter(reservation => {
      const start = dayjs(reservation.startTime);
      const end = dayjs(reservation.endTime);
      // 过滤掉已结束的预约
      if (end.isBefore(now)) {
        return false;
      }
      // 检查时间段是否与预约重叠
      return (start.isBefore(slotEnd) && end.isAfter(slotStart)) && 
             (start.isSame(date, 'day') || end.isSame(date, 'day') || 
              (start.isBefore(date, 'day') && end.isAfter(date, 'day')));
    });
  };

  // 检查时间段是否有冲突（只检查同一会议室内的冲突）
  const hasConflict = (date: Dayjs, hour: number, minute: number, roomId: number) => {
    const reservations = getReservationsForTimeSlot(date, hour, minute);
    // 只检查同一会议室内的预约数量
    const sameRoomReservations = reservations.filter(r => r.meetingRoom.id === roomId);
    return sameRoomReservations.length > 1; // 如果同一会议室同时有多个预约，说明有冲突
  };

  // 渲染时间轴视图
  const renderTimelineView = () => {
    const timeSlots = generateTimeSlots();
    const now = dayjs();
    const dateReservations = reservations.filter(reservation => {
      const start = dayjs(reservation.startTime);
      const end = dayjs(reservation.endTime);
      // 过滤掉已结束的预约
      if (end.isBefore(now)) {
        return false;
      }
      return selectedDate.isSame(start, 'day') || 
             selectedDate.isSame(end, 'day') || 
             (selectedDate.isAfter(start, 'day') && selectedDate.isBefore(end, 'day'));
    });

    // 按开始时间排序
    dateReservations.sort((a, b) => {
      return dayjs(a.startTime).valueOf() - dayjs(b.startTime).valueOf();
    });

    return (
      <div>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <Space size={window.innerWidth < 768 ? 'small' : 'middle'}>
            <Button 
              onClick={() => setSelectedDate(selectedDate.subtract(1, 'day'))}
              size={window.innerWidth < 768 ? 'small' : 'middle'}
            >
              前一天
            </Button>
            <Button 
              onClick={() => setSelectedDate(dayjs())}
              size={window.innerWidth < 768 ? 'small' : 'middle'}
            >
              今天
            </Button>
            <Button 
              onClick={() => setSelectedDate(selectedDate.add(1, 'day'))}
              size={window.innerWidth < 768 ? 'small' : 'middle'}
            >
              后一天
            </Button>
          </Space>
          <div style={{ fontSize: window.innerWidth < 768 ? 14 : 16, fontWeight: 'bold' }}>
            {selectedDate.format('YYYY年MM月DD日 dddd')}
          </div>
        </div>

        <Card>
          {dateReservations.length === 0 ? (
            <Empty description="该日期暂无预约" />
          ) : (
            <Timeline
              mode="left"
              items={dateReservations.map(reservation => {
                const start = dayjs(reservation.startTime);
                const end = dayjs(reservation.endTime);
                const duration = end.diff(start, 'minute');
                const statusColor = reservation.status === 'approved' ? 'green' : 
                                   reservation.status === 'pending' ? 'blue' : 'gray';
                
                return {
                  color: statusColor,
                  children: (
                    <div style={{ padding: '8px 0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div>
                          <div style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 4 }}>
                            {reservation.title}
                          </div>
                          <div style={{ color: '#666', fontSize: 14 }}>
                            <ClockCircleOutlined /> {start.format('HH:mm')} - {end.format('HH:mm')}
                            <span style={{ marginLeft: 8 }}>({duration}分钟)</span>
                          </div>
                          <div style={{ color: '#666', fontSize: 14, marginTop: 4 }}>
                            <UserOutlined /> {reservation.user.name}
                          </div>
                          {reservation.description && (
                            <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                              {reservation.description}
                            </div>
                          )}
                        </div>
                        <div>
                          {getStatusTag(reservation.status)}
                        </div>
                      </div>
                    </div>
                  )
                };
              })}
            />
          )}
        </Card>

        {/* 时间段占用可视化 - 按会议室分组 */}
        {rooms.map((room) => {
          const roomReservations = dateReservations.filter(r => r.meetingRoom.id === room.id);
          // 检查该会议室是否有时间段冲突（同一时间段多个预约）
          const hasRoomConflicts = timeSlots.some(slot => {
            const slotReservations = getReservationsForTimeSlot(selectedDate, slot.hour, slot.minute)
              .filter(r => r.meetingRoom.id === room.id);
            return slotReservations.length > 1; // 同一会议室同一时间段有多个预约即为冲突
          });

          // 如果该会议室没有预约且没有冲突，不显示该会议室的卡片
          if (roomReservations.length === 0 && !hasRoomConflicts) {
            return null;
          }

          return (
            <Card 
              key={room.id} 
              title={`${room.name} - ${room.location} (容量: ${room.capacity}人)`}
              style={{ marginTop: 16 }}
              size="small"
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
                {timeSlots.map((slot, index) => {
                  // 只获取该会议室的预约
                  const slotReservations = getReservationsForTimeSlot(selectedDate, slot.hour, slot.minute)
                    .filter(r => r.meetingRoom.id === room.id);
                  // 同一会议室同一时间段有多个预约才算冲突
                  const conflict = slotReservations.length > 1;
                  const occupied = slotReservations.length > 0;
                  
                  return (
                    <div
                      key={index}
                      style={{
                        padding: '8px',
                        border: conflict ? '2px solid #ff4d4f' : '1px solid #d9d9d9',
                        borderRadius: '4px',
                        backgroundColor: conflict ? '#fff1f0' : occupied ? (slotReservations[0] && slotReservations[0].status === 'approved' ? '#f6ffed' : '#e6f7ff') : '#fafafa',
                        textAlign: 'center',
                        cursor: occupied ? 'pointer' : 'default',
                        transition: 'all 0.2s'
                      }}
                      onClick={() => {
                        if (slotReservations.length > 0) {
                          setDateReservations(slotReservations);
                          setModalVisible(true);
                        }
                      }}
                      title={conflict ? '时间段冲突！' : occupied ? `已占用 (${slotReservations[0].title})` : '空闲'}
                    >
                      <div style={{ fontSize: 12, fontWeight: 'bold', marginBottom: 4 }}>
                        {slot.time}
                      </div>
                      <div style={{ fontSize: 11, color: conflict ? '#ff4d4f' : occupied ? '#52c41a' : '#999' }}>
                        {conflict ? '冲突' : occupied ? '占用' : '空闲'}
                      </div>
                      {slotReservations.length > 0 && (
                        <div style={{ fontSize: 10, color: '#666', marginTop: 4 }}>
                          {slotReservations[0].title}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {hasRoomConflicts && (
                <Alert
                  message="检测到时间段冲突"
                  description="红色边框标记的时间段存在多个预约（同一会议室），请检查并处理冲突。"
                  type="warning"
                  showIcon
                  style={{ marginTop: 16 }}
                />
              )}
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div>
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CalendarOutlined />
              <span style={{ fontSize: window.innerWidth < 768 ? 14 : 16 }}>预约日历（所有会议室）</span>
            </div>
            <Button.Group>
              <Button
                type={viewMode === 'calendar' ? 'primary' : 'default'}
                icon={<CalendarOutlined />}
                onClick={() => setViewMode('calendar')}
                size={window.innerWidth < 768 ? 'small' : 'middle'}
              >
                日历视图
              </Button>
              <Button
                type={viewMode === 'timeline' ? 'primary' : 'default'}
                icon={<ClockCircleOutlined />}
                onClick={() => setViewMode('timeline')}
                size={window.innerWidth < 768 ? 'small' : 'middle'}
              >
                时间轴视图
              </Button>
            </Button.Group>
          </div>
        }
      >
        {viewMode === 'calendar' ? (
            <AntCalendar
              value={selectedDate}
              onChange={setSelectedDate}
              dateCellRender={dateCellRender}
              headerRender={({ value, type, onChange, onTypeChange }) => {
                return (
                  <div style={{ padding: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <Button
                        onClick={() => onChange(value.subtract(1, 'month'))}
                        size={window.innerWidth < 768 ? 'small' : 'middle'}
                      >
                        上个月
                      </Button>
                      <span style={{ margin: '0 8px', fontSize: window.innerWidth < 768 ? 14 : 16, fontWeight: 'bold' }}>
                        {value.format('YYYY年MM月')}
                      </span>
                      <Button
                        onClick={() => onChange(value.add(1, 'month'))}
                        size={window.innerWidth < 768 ? 'small' : 'middle'}
                      >
                        下个月
                      </Button>
                    </div>
                    <Button 
                      onClick={() => onChange(dayjs())}
                      size={window.innerWidth < 768 ? 'small' : 'middle'}
                    >
                      今天
                    </Button>
                  </div>
                );
              }}
            />
          ) : (
            renderTimelineView()
          )}
      </Card>

      <Modal
        title={
          <div>
            <CalendarOutlined style={{ marginRight: 8 }} />
            {selectedDate.format('YYYY年MM月DD日')} 的预约详情
          </div>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={window.innerWidth < 768 ? '95%' : 700}
      >
        {dateReservations.length > 0 ? (
          <List
            dataSource={dateReservations}
            renderItem={(reservation) => (
              <List.Item>
                <List.Item.Meta
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{reservation.title}</span>
                      {getStatusTag(reservation.status)}
                    </div>
                  }
                  description={
                    <div>
                      <div>
                        <strong>会议室：</strong>
                        {reservation.meetingRoom.name} ({reservation.meetingRoom.location})
                      </div>
                      <div>
                        <strong>预约人：</strong>
                        {reservation.user.name}
                      </div>
                      <div>
                        <strong>时间：</strong>
                        {dayjs(reservation.startTime).format('YYYY-MM-DD HH:mm')} -{' '}
                        {dayjs(reservation.endTime).format('YYYY-MM-DD HH:mm')}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        ) : (
          <Empty description="该日期没有预约" />
        )}
      </Modal>
    </div>
  );
};

export default Calendar;


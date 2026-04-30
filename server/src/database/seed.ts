import { User, UserRole } from '../models/User';
import { MeetingRoom, RoomStatus } from '../models/MeetingRoom';

export async function seedData() {
  try {
    // 创建默认管理员账户（如果不存在）
    const adminCount = await User.count({ where: { role: UserRole.ADMIN } });
    if (adminCount === 0) {
      await User.create({
        username: 'admin',
        email: 'admin@example.com',
        password: '123456',
        name: '系统管理员',
        role: UserRole.ADMIN
      });
      console.log('已创建默认管理员账户: admin / 123456');
    }

    // 创建默认管理者账户（如果不存在）
    const managerCount = await User.count({ where: { role: UserRole.MANAGER } });
    if (managerCount === 0) {
      await User.create({
        username: 'manager',
        email: 'manager@example.com',
        password: '123456',
        name: '系统管理者',
        role: UserRole.MANAGER
      });
      console.log('已创建默认管理者账户: manager / 123456');
    }

    // 检查是否存在示例会议室数据（通过检查是否有特定名称的会议室）
    const sampleRoom = await MeetingRoom.findOne({ where: { name: '会议室A-101' } });
    if (!sampleRoom) {
      const rooms = [
        {
          name: '会议室A-101',
          capacity: 20,
          location: '1楼A区',
          facilities: '投影仪、白板、WiFi、音响系统、视频会议设备',
          description: '中型会议室，适合团队会议、培训和小型研讨会',
          status: RoomStatus.AVAILABLE
        },
        {
          name: '会议室B-201',
          capacity: 50,
          location: '2楼B区',
          facilities: '大型投影幕、白板、WiFi、专业音响、视频会议系统、麦克风',
          description: '大型会议室，适合大型会议、产品发布会、培训课程',
          status: RoomStatus.AVAILABLE
        },
        {
          name: '会议室C-301',
          capacity: 10,
          location: '3楼C区',
          facilities: '智能白板、WiFi、视频会议设备',
          description: '小型会议室，适合小组讨论、面试、一对一会议',
          status: RoomStatus.AVAILABLE
        },
        {
          name: '会议室D-102',
          capacity: 30,
          location: '1楼D区',
          facilities: '投影仪、白板、WiFi、音响系统',
          description: '标准会议室，适合部门会议、项目讨论',
          status: RoomStatus.AVAILABLE
        },
        {
          name: '会议室E-202',
          capacity: 15,
          location: '2楼E区',
          facilities: '智能白板、WiFi、视频会议设备、咖啡机',
          description: '舒适的中小型会议室，适合创意讨论、团队协作',
          status: RoomStatus.AVAILABLE
        },
        {
          name: '会议室F-401',
          capacity: 100,
          location: '4楼F区',
          facilities: '大型LED屏幕、专业音响系统、舞台灯光、WiFi、多路视频会议、同声传译设备',
          description: '多功能会议厅，适合大型活动、年会、学术会议、新闻发布会',
          status: RoomStatus.AVAILABLE
        },
        {
          name: '会议室G-302',
          capacity: 8,
          location: '3楼G区',
          facilities: '视频会议设备、WiFi、智能白板',
          description: '小型会议室，适合远程会议、小型讨论',
          status: RoomStatus.AVAILABLE
        },
        {
          name: '会议室H-103',
          capacity: 25,
          location: '1楼H区',
          facilities: '投影仪、白板、WiFi、音响系统、视频会议设备',
          description: '标准会议室，适合部门例会、培训',
          status: RoomStatus.MAINTENANCE
        }
      ];

      for (const room of rooms) {
        await MeetingRoom.create(room);
      }
      console.log(`已创建 ${rooms.length} 个示例会议室`);
    }
  } catch (error) {
    console.error('初始化示例数据失败:', error);
  }
}


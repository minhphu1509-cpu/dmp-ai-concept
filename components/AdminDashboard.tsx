import React, { useState, useMemo } from 'react';
import { Language } from '../types';
import { UserGroupIcon, CubeIcon, ChartBarIcon, CogIcon, ClockIcon, ExclamationTriangleIcon, TrophyIcon } from './Icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Sector } from 'recharts';

interface AdminDashboardProps {
  language: Language;
}

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-neutral-900 p-6 rounded-lg flex items-center space-x-4 border border-neutral-800/50">
        <div className="p-3 bg-amber-500/20 rounded-full">{icon}</div>
        <div>
            <p className="text-sm text-neutral-400">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    </div>
);

const ToggleButton: React.FC<{ children: React.ReactNode; onClick: () => void; isActive: boolean }> = ({ children, onClick, isActive }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${
            isActive ? 'bg-amber-500 text-black' : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
        }`}
    >
        {children}
    </button>
);


// EXPANDED MOCK DATA
const MOCK_ACTIVITY_DATA_MONTHLY = [
  { name: 'Jul \'24', users: 250, projects: 180 }, { name: 'Aug \'24', users: 280, projects: 210 },
  { name: 'Sep \'24', users: 350, projects: 280 }, { name: 'Oct \'24', users: 320, projects: 260 },
  { name: 'Nov \'24', users: 410, projects: 350 }, { name: 'Dec \'24', users: 450, projects: 390 },
  { name: 'Jan \'25', users: 520, projects: 480 }, { name: 'Feb \'25', users: 480, projects: 450 },
  { name: 'Mar \'25', users: 550, projects: 510 }, { name: 'Apr \'25', users: 600, projects: 580 },
  { name: 'May \'25', users: 680, projects: 650 }, { name: 'Jun \'25', users: 720, projects: 700 },
];

const MOCK_FEATURE_ANALYTICS = [
    { id: 'concept-art', name_en: 'Concept Art', name_vi: 'Nghệ thuật ý tưởng', usage: 12450, totalTime: 112050, errorCount: 250 },
    { id: '2d-to-3d-perspective', name_en: '2D to 3D Perspective', name_vi: 'Phối cảnh 3D từ 2D', usage: 9870, totalTime: 153972, errorCount: 410 },
    { id: 'ai-inpainting-editor', name_en: 'AI Inpainting Editor', name_vi: 'Trình chỉnh sửa Inpainting', usage: 8120, totalTime: 49532, errorCount: 150 },
    { id: 'sketch-to-image', name_en: 'Sketch to Image', name_vi: 'Vẽ sang Ảnh', usage: 6540, totalTime: 81096, errorCount: 300 },
    { id: 'text-to-video', name_en: 'Text to Video', name_vi: 'Văn bản thành Video', usage: 2100, totalTime: 262500, errorCount: 180 },
    { id: 'map-analysis', name_en: 'Map Analysis', name_vi: 'Phân tích Bản đồ', usage: 4320, totalTime: 23760, errorCount: 50 },
    { id: 'interior-design-pro', name_en: 'Interior Design Pro', name_vi: 'Thiết kế Nội thất Pro', usage: 7890, totalTime: 110460, errorCount: 210 },
];

const MOCK_FEATURE_ADOPTION = MOCK_ACTIVITY_DATA_MONTHLY.map((month, i) => ({
    name: month.name,
    'concept-art': 100 + i * 50 + Math.random() * 20,
    '2d-to-3d-perspective': 50 + i * 40 + Math.random() * 20,
    'ai-inpainting-editor': 80 + i * 30 + Math.random() * 15,
    'interior-design-pro': 40 + i * 35 + Math.random() * 10,
}));

const MOCK_GENERATION_TIMES = MOCK_FEATURE_ANALYTICS.map(f => ({
    name: f.name_en,
    vi_name: f.name_vi,
    time: f.totalTime / f.usage
}));

const MOCK_ERROR_RATES = MOCK_ACTIVITY_DATA_MONTHLY.map((month, i) => ({
    name: month.name,
    rate: 1.5 + Math.sin(i) * 0.5 + Math.random() * 0.4,
}));

const MOCK_ERROR_BREAKDOWN = [
    { name: 'Content Filter', vi_name: 'Bộ lọc Nội dung', value: 45, color: '#f87171' },
    { name: 'Invalid Key', vi_name: 'Key không hợp lệ', value: 25, color: '#fb923c' },
    { name: 'Server Error', vi_name: 'Lỗi Máy chủ', value: 15, color: '#facc15' },
    { name: 'User Error', vi_name: 'Lỗi Người dùng', value: 10, color: '#3b82f6' },
    { name: 'Other', vi_name: 'Khác', value: 5, color: '#a78bfa' },
];

const MOCK_LEADERBOARD_DATA = [
    { rank: 1, user: 'DesignMaster', projects: 215, lastActive: '1h ago' },
    { rank: 2, user: 'ArchVizPro', projects: 198, lastActive: '3h ago' },
    { rank: 3, user: 'ConceptKing', projects: 182, lastActive: '2d ago' },
    { rank: 4, user: 'FutureScapes', projects: 175, lastActive: '5h ago' },
    { rank: 5, user: 'Studio_XYZ', projects: 160, lastActive: '1d ago' },
];

const MOCK_SESSION_DURATION = MOCK_ACTIVITY_DATA_MONTHLY.map((month, i) => ({
    name: month.name,
    duration: 15.2 + i * 0.3 + Math.sin(i) * 0.8,
}));


const ActiveShape = (props: any) => {
  const RADIAN = Math.PI / 180;
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill} className="font-bold text-lg">{`${(percent * 100).toFixed(0)}%`}</text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius} startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} startAngle={startAngle} endAngle={endAngle} innerRadius={outerRadius + 6} outerRadius={outerRadius + 10} fill={fill} />
      <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="#e5e5e5" className="text-sm">{`${payload.name}`}</text>
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} dy={18} textAnchor={textAnchor} fill="#a3a3a3" className="text-xs">{`(${value} errors)`}</text>
    </g>
  );
};


export const AdminDashboard: React.FC<AdminDashboardProps> = ({ language }) => {
    const [activityRange, setActivityRange] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
    const [activeIndex, setActiveIndex] = useState(0);

    const onPieEnter = (_: any, index: number) => {
        setActiveIndex(index);
    };

    const titles = {
        dashboard: language === 'vi' ? 'Bảng phân tích Toàn diện' : 'Comprehensive Analytics Dashboard',
        activeUsers: language === 'vi' ? 'Người dùng hoạt động' : 'Active Users',
        projects: language === 'vi' ? 'Tổng số dự án' : 'Total Projects',
        gpu: language === 'vi' ? 'Sử dụng GPU' : 'GPU Utilization',
        avgGenTime: language === 'vi' ? 'Thời gian tạo TB' : 'Avg. Gen Time',
        errorRate: language === 'vi' ? 'Tỷ lệ lỗi AI' : 'AI Error Rate',
        sessionDuration: language === 'vi' ? 'Thời gian phiên TB' : 'Avg. Session Duration',
        dauMauRatio: language === 'vi' ? 'Tỷ lệ DAU/MAU' : 'DAU/MAU Ratio',
        apiCalls: language === 'vi' ? 'Tổng cuộc gọi API' : 'Total API Calls',
        activity: language === 'vi' ? 'Hoạt động & Tăng trưởng' : 'Activity & Growth',
        adoption: language === 'vi' ? 'Mức độ chấp nhận Tính năng' : 'Feature Adoption Over Time',
        featureAnalytics: language === 'vi' ? 'Phân tích Tính năng' : 'Feature Analytics',
        systemHealth: language === 'vi' ? 'Tình trạng Hệ thống' : 'System Health',
        genTimeByFeature: language === 'vi' ? 'Thời gian tạo theo Tính năng' : 'Generation Time by Feature',
        errorBreakdown: language === 'vi' ? 'Phân loại Lỗi API' : 'API Error Breakdown',
        errorRateTrend: language === 'vi' ? 'Xu hướng Tỷ lệ lỗi' : 'Error Rate Trend',
        userEngagement: language === 'vi' ? 'Tương tác Người dùng' : 'User Engagement',
        leaderboard: language === 'vi' ? 'Bảng xếp hạng Người dùng' : 'User Leaderboard',
        daily: language === 'vi' ? 'Ngày' : 'Daily',
        weekly: language === 'vi' ? 'Tuần' : 'Weekly',
        monthly: language === 'vi' ? 'Tháng' : 'Monthly',
    };
    
    const maxUsage = Math.max(...MOCK_FEATURE_ANALYTICS.map(f => f.usage));

    return (
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto bg-neutral-950/50 text-neutral-200">
            <h1 className="text-3xl font-bold text-white mb-8">{titles.dashboard}</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title={titles.activeUsers} value="1,284" icon={<UserGroupIcon className="h-6 w-6 text-amber-400" />} />
                <StatCard title={titles.projects} value="5,621" icon={<CubeIcon className="h-6 w-6 text-amber-400" />} />
                <StatCard title={titles.sessionDuration} value="16.2 min" icon={<ClockIcon className="h-6 w-6 text-amber-400" />} />
                <StatCard title={titles.apiCalls} value="2.1M" icon={<ChartBarIcon className="h-6 w-6 text-amber-400" />} />
                <StatCard title={titles.dauMauRatio} value="45%" icon={<UserGroupIcon className="h-6 w-6 text-amber-400" />} />
                <StatCard title={titles.gpu} value="78%" icon={<CogIcon className="h-6 w-6 text-amber-400" />} />
                <StatCard title={titles.avgGenTime} value="18.5s" icon={<ClockIcon className="h-6 w-6 text-amber-400" />} />
                <StatCard title={titles.errorRate} value="1.9%" icon={<ExclamationTriangleIcon className="h-6 w-6 text-amber-400" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
                <div className="lg:col-span-3 bg-neutral-900 p-6 rounded-lg border border-neutral-800/50">
                    <h2 className="text-xl font-semibold text-white mb-4">{titles.activity}</h2>
                    <div className="h-80">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={MOCK_ACTIVITY_DATA_MONTHLY} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                                <XAxis dataKey="name" stroke="#a3a3a3" fontSize={12} />
                                <YAxis stroke="#a3a3a3" fontSize={12} />
                                <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #404040', borderRadius: '0.5rem' }} cursor={{ fill: '#52525250' }} />
                                <Legend />
                                <Bar dataKey="projects" fill="#f59e0b" name={language === 'vi' ? 'Dự án' : 'Projects'} />
                                <Bar dataKey="users" fill="#fcd34d" name={language === 'vi' ? 'Người dùng' : 'Users'} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                 <div className="lg:col-span-2 bg-neutral-900 p-6 rounded-lg border border-neutral-800/50">
                    <h2 className="text-xl font-semibold text-white mb-4">{titles.adoption}</h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={MOCK_FEATURE_ADOPTION} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                                <XAxis dataKey="name" stroke="#a3a3a3" fontSize={12} />
                                <YAxis stroke="#a3a3a3" fontSize={12} />
                                <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #404040', borderRadius: '0.5rem' }} />
                                <Legend />
                                <Area type="monotone" dataKey="concept-art" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} name={language==='vi' ? 'Ý tưởng' : 'Concept'}/>
                                <Area type="monotone" dataKey="2d-to-3d-perspective" stackId="1" stroke="#fcd34d" fill="#fcd34d" fillOpacity={0.6} name={language==='vi' ? '2D > 3D' : '2D > 3D'}/>
                                <Area type="monotone" dataKey="ai-inpainting-editor" stackId="1" stroke="#a3e635" fill="#a3e635" fillOpacity={0.6} name="Inpainting"/>
                                <Area type="monotone" dataKey="interior-design-pro" stackId="1" stroke="#60a5fa" fill="#60a5fa" fillOpacity={0.6} name={language==='vi' ? 'Nội thất' : 'Interior'}/>
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="bg-neutral-900 p-6 rounded-lg border border-neutral-800/50 mb-8">
                 <h2 className="text-xl font-semibold text-white mb-4">{titles.featureAnalytics}</h2>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-neutral-400 uppercase border-b border-neutral-700">
                            <tr>
                                <th scope="col" className="px-4 py-3">{language === 'vi' ? 'Tính năng' : 'Feature'}</th>
                                <th scope="col" className="px-4 py-3">{language === 'vi' ? 'Lượt dùng' : 'Usage Count'}</th>
                                <th scope="col" className="px-4 py-3">{language === 'vi' ? 'Thời gian dùng' : 'Time Spent (min)'}</th>
                                <th scope="col" className="px-4 py-3">{language === 'vi' ? 'Thời gian tạo TB' : 'Avg. Time (s)'}</th>
                                <th scope="col" className="px-4 py-3">{language === 'vi' ? 'Tỷ lệ lỗi' : 'Error Rate'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {MOCK_FEATURE_ANALYTICS.map((f, i) => (
                                <tr key={f.id} className="border-b border-neutral-800 hover:bg-neutral-800/50">
                                    <td className="px-4 py-3 font-medium">{language === 'vi' ? f.name_vi : f.name_en}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <span>{f.usage.toLocaleString()}</span>
                                            <div className="w-24 bg-neutral-700 rounded-full h-2"><div className="bg-amber-500 h-2 rounded-full" style={{width: `${(f.usage/maxUsage)*100}%`}}></div></div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">{(f.totalTime/60).toFixed(0).toLocaleString()}</td>
                                    <td className="px-4 py-3">{(f.totalTime/f.usage).toFixed(1)}s</td>
                                    <td className="px-4 py-3">{((f.errorCount/f.usage)*100).toFixed(1)}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4">{titles.systemHealth}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                 <div className="bg-neutral-900 p-6 rounded-lg border border-neutral-800/50">
                    <h3 className="font-semibold text-white mb-4">{titles.genTimeByFeature}</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={MOCK_GENERATION_TIMES} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                                <XAxis type="number" stroke="#a3a3a3" fontSize={12} tickFormatter={(tick) => `${tick.toFixed(0)}s`} />
                                <YAxis type="category" dataKey={language === 'vi' ? 'vi_name' : 'name'} stroke="#a3a3a3" fontSize={10} width={80} interval={0} />
                                <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #404040', borderRadius: '0.5rem' }} cursor={{fill: '#52525250'}} formatter={(value: number) => `${value.toFixed(1)}s`} />
                                <Bar dataKey="time" name={language === 'vi' ? 'Thời gian (giây)' : 'Time (s)'} fill="#60a5fa" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                 <div className="bg-neutral-900 p-6 rounded-lg border border-neutral-800/50">
                    <h3 className="font-semibold text-white mb-4">{titles.errorBreakdown}</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie activeIndex={activeIndex} activeShape={(props:any) => <ActiveShape {...props} name={language === 'vi' ? props.payload.vi_name : props.payload.name} />} data={MOCK_ERROR_BREAKDOWN} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" dataKey="value" onMouseEnter={onPieEnter}>
                                    {MOCK_ERROR_BREAKDOWN.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="bg-neutral-900 p-6 rounded-lg border border-neutral-800/50">
                    <h3 className="font-semibold text-white mb-4">{titles.errorRateTrend}</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={MOCK_ERROR_RATES} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                                <XAxis dataKey="name" stroke="#a3a3a3" fontSize={12} />
                                <YAxis stroke="#a3a3a3" fontSize={12} tickFormatter={(tick) => `${tick.toFixed(1)}%`} />
                                <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #404040', borderRadius: '0.5rem' }} formatter={(value:number) => `${value.toFixed(2)}%`} />
                                <Line type="monotone" dataKey="rate" name={language === 'vi' ? 'Tỷ lệ lỗi' : 'Error Rate'} stroke="#f87171" strokeWidth={2} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-4">{titles.userEngagement}</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-neutral-900 p-6 rounded-lg border border-neutral-800/50">
                     <h3 className="font-semibold text-white mb-4">{titles.leaderboard}</h3>
                     <table className="w-full text-sm text-left">
                        <thead className="text-xs text-neutral-400 uppercase">
                            <tr>
                                <th scope="col" className="px-4 py-3">{language === 'vi' ? 'Hạng' : 'Rank'}</th>
                                <th scope="col" className="px-4 py-3">{language === 'vi' ? 'Người dùng' : 'User'}</th>
                                <th scope="col" className="px-4 py-3">{language === 'vi' ? 'Dự án' : 'Projects'}</th>
                                <th scope="col" className="px-4 py-3">{language === 'vi' ? 'Hoạt động cuối' : 'Last Active'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {MOCK_LEADERBOARD_DATA.map((user) => (
                                <tr key={user.rank} className="border-t border-neutral-800">
                                    <td className="px-4 py-3 font-bold text-lg">{user.rank === 1 ? <TrophyIcon className="w-6 h-6 text-yellow-400"/> : user.rank}</td>
                                    <td className="px-4 py-3 font-medium">{user.user}</td>
                                    <td className="px-4 py-3">{user.projects}</td>
                                    <td className="px-4 py-3 text-neutral-400">{user.lastActive}</td>
                                </tr>
                            ))}
                        </tbody>
                     </table>
                </div>
                 <div className="bg-neutral-900 p-6 rounded-lg border border-neutral-800/50">
                    <h3 className="font-semibold text-white mb-4">{titles.sessionDuration}</h3>
                    <div className="h-64">
                         <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={MOCK_SESSION_DURATION} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                                <XAxis dataKey="name" stroke="#a3a3a3" fontSize={12} />
                                <YAxis stroke="#a3a3a3" fontSize={12} tickFormatter={(tick) => `${tick.toFixed(0)}m`} />
                                <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #404040', borderRadius: '0.5rem' }} formatter={(value:number) => `${value.toFixed(1)} min`} />
                                <Line type="monotone" dataKey="duration" name={language === 'vi' ? 'Thời gian (phút)' : 'Duration (min)'} stroke="#a3e635" strokeWidth={2} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

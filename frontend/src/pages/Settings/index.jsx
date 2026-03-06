import React, { useState } from 'react';
import { Tabs, Card, Table, Tag, Button, Space, Typography, Switch, List, Avatar } from 'antd';
import { UserOutlined, SettingOutlined, AuditOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const ROLE_META = {
    admin: { label: '管理员', color: 'red' },
    analyst: { label: '分析师', color: 'blue' },
    viewer: { label: '访客', color: 'green' },
};

const SYSTEM_ITEMS = [
    { title: '启用公开分享', desc: '允许将指定仪表盘通过链接分享给外部合作方', checked: true },
    { title: '实时数据刷新', desc: '仪表盘每 5 分钟自动拉取最新数据', checked: true },
    { title: '多因子认证 (MFA)', desc: '管理员登录时需进行短信或身份验证器二次确认', checked: true },
    { title: '敏感字段脱敏', desc: '手机号、身份证号、银行卡号在前端展示时自动脱敏', checked: true },
    { title: '夜间批处理窗口', desc: '每日 00:30-05:30 降低在线查询优先级，保障批任务', checked: false },
];

const AUDIT_LOGS = [
    { action: '新增数据源', user: '张伟', time: '2026-03-06 10:22:15', ip: '10.20.1.12', module: '数据源管理', result: '成功' },
    { action: '编辑图表配置', user: '刘娜', time: '2026-03-06 09:48:02', ip: '10.20.1.25', module: '仪表盘', result: '成功' },
    { action: '导出分析结果', user: '王敏', time: '2026-03-05 18:31:43', ip: '10.20.3.14', module: '数据分析', result: '成功' },
    { action: '修改用户角色', user: '管理员', time: '2026-03-05 17:16:09', ip: '10.20.1.8', module: '系统设置', result: '成功' },
    { action: '删除数据源', user: '陈浩', time: '2026-03-05 14:06:55', ip: '10.20.2.32', module: '数据源管理', result: '失败' },
    { action: '登录系统', user: '孙颖', time: '2026-03-05 08:12:18', ip: '10.20.4.66', module: '认证中心', result: '成功' },
    { action: '新建仪表盘', user: '管理员', time: '2026-03-04 15:29:11', ip: '10.20.1.8', module: '仪表盘', result: '成功' },
    { action: '测试 API 连接', user: '刘娜', time: '2026-03-04 11:43:50', ip: '10.20.1.25', module: '数据源管理', result: '成功' },
];

const Settings = () => {
    const [users] = useState([
        { id: 1, username: '管理员', role: 'admin', status: 'active', email: 'admin@dashboard.cn', department: '平台运维', last_login: '2026-03-07 09:10' },
        { id: 2, username: '张伟', role: 'analyst', status: 'active', email: 'zhang.wei@dashboard.cn', department: '经营分析', last_login: '2026-03-07 08:52' },
        { id: 3, username: '刘娜', role: 'analyst', status: 'active', email: 'liu.na@dashboard.cn', department: '数据治理', last_login: '2026-03-07 08:47' },
        { id: 4, username: '王敏', role: 'viewer', status: 'active', email: 'wang.min@dashboard.cn', department: '供应链', last_login: '2026-03-06 21:33' },
        { id: 5, username: '陈浩', role: 'viewer', status: 'active', email: 'chen.hao@dashboard.cn', department: '财务中心', last_login: '2026-03-06 20:16' },
        { id: 6, username: '孙颖', role: 'viewer', status: 'inactive', email: 'sun.ying@dashboard.cn', department: '渠道运营', last_login: '2026-03-05 08:12' },
        { id: 7, username: '赵磊', role: 'viewer', status: 'active', email: 'zhao.lei@dashboard.cn', department: '客服中心', last_login: '2026-03-06 19:02' },
        { id: 8, username: '周洁', role: 'analyst', status: 'active', email: 'zhou.jie@dashboard.cn', department: '产品运营', last_login: '2026-03-06 22:45' },
    ]);

    const columns = [
        {
            title: '用户名',
            dataIndex: 'username',
            key: 'username',
            render: (text) => (
                <Space>
                    <Avatar icon={<UserOutlined />} size="small" />
                    <span className="font-bold">{text}</span>
                </Space>
            ),
        },
        {
            title: '角色',
            dataIndex: 'role',
            key: 'role',
            render: (role) => (
                <Tag color={ROLE_META[role]?.color || 'default'}>
                    {ROLE_META[role]?.label || role}
                </Tag>
            ),
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'active' ? 'success' : 'default'}>
                    {status === 'active' ? '正常' : '禁用'}
                </Tag>
            ),
        },
        {
            title: '部门',
            dataIndex: 'department',
            key: 'department',
        },
        {
            title: '邮箱',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: '最后登录',
            dataIndex: 'last_login',
            key: 'last_login',
        },
        {
            title: '操作',
            key: 'action',
            render: () => (
                <Space size="middle">
                    <Button type="link" size="small">编辑</Button>
                    <Button type="link" danger size="small">重置密码</Button>
                </Space>
            ),
        },
    ];

    const items = [
        {
            key: 'users',
            label: (
                <span>
                    <UserOutlined />
                    用户管理
                </span>
            ),
            children: (
                <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                    <div className="flex justify-between items-center mb-4">
                        <Paragraph type="secondary">配置平台访问用户、角色权限与归属部门</Paragraph>
                        <Button type="primary">邀请成员</Button>
                    </div>
                    <Table
                        columns={columns}
                        dataSource={users}
                        rowKey="id"
                        className="shadow-sm rounded-xl overflow-hidden"
                        pagination={{ pageSize: 6 }}
                    />
                </div>
            ),
        },
        {
            key: 'system',
            label: (
                <span>
                    <SettingOutlined />
                    系统参数
                </span>
            ),
            children: (
                <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                    <List
                        itemLayout="horizontal"
                        dataSource={SYSTEM_ITEMS}
                        renderItem={(item) => (
                            <List.Item actions={[<Switch checked={item.checked} />]}>
                                <List.Item.Meta
                                    title={<span className="font-bold text-gray-700">{item.title}</span>}
                                    description={item.desc}
                                />
                            </List.Item>
                        )}
                    />
                </div>
            ),
        },
        {
            key: 'logs',
            label: (
                <span>
                    <AuditOutlined />
                    审计日志
                </span>
            ),
            children: (
                <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                    <List
                        dataSource={AUDIT_LOGS}
                        renderItem={(item) => (
                            <List.Item>
                                <div className="flex justify-between w-full text-sm gap-3">
                                    <Space>
                                        <Tag color="blue">{item.module}</Tag>
                                        <span className="font-medium">{item.action}</span>
                                        <Tag color="default">{item.user}</Tag>
                                    </Space>
                                    <Space>
                                        <span className="text-gray-400">{item.time}</span>
                                        <Tag>{item.ip}</Tag>
                                        <Tag color={item.result === '成功' ? 'success' : 'error'}>{item.result}</Tag>
                                    </Space>
                                </div>
                            </List.Item>
                        )}
                    />
                </div>
            ),
        },
    ];

    return (
        <div className="p-6">
            <div className="mb-8">
                <Title level={2}>系统配置</Title>
                <Paragraph type="secondary">管理平台核心设置、安全策略与用户权限</Paragraph>
            </div>

            <Card className="rounded-2xl shadow-sm border-none">
                <Tabs
                    defaultActiveKey="users"
                    items={items}
                    tabPosition="left"
                    size="large"
                    className="min-h-[500px]"
                />
            </Card>
        </div>
    );
};

export default Settings;

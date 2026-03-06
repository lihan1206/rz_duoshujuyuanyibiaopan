import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Space, Typography, Tag, Empty, Spin } from 'antd';
import { PlusOutlined, DashboardOutlined, CalendarOutlined, LayoutOutlined, EditOutlined } from '@ant-design/icons';
import client from '../../api/client';
import ChartCard from '../../components/Dashboard/ChartCard';
import ChartEditor from '../../components/Dashboard/ChartEditor';

const { Title, Paragraph, Text } = Typography;

const Dashboards = () => {
    const [dashboards, setDashboards] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedDashboard, setSelectedDashboard] = useState(null);
    const [editorVisible, setEditorVisible] = useState(false);
    const [editingChart, setEditingChart] = useState(null);

    const fetchDashboards = async () => {
        setLoading(true);
        try {
            const res = await client.get('/dashboards/');
            setDashboards(res);
            if (res.length > 0 && !selectedDashboard) {
                setSelectedDashboard(res[0]);
            } else if (selectedDashboard) {
                // Refresh selected dashboard
                const updated = res.find(d => d.id === selectedDashboard.id);
                if (updated) setSelectedDashboard(updated);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboards();
    }, []);

    if (loading && dashboards.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Spin size="large" />
                <span className="ml-3 text-gray-500">加载仪表盘中...</span>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <Title level={2}>我的仪表盘</Title>
                    <Paragraph type="secondary">查看和管理您的数据可视化布局</Paragraph>
                </div>
                <Button type="primary" icon={<PlusOutlined />} size="large" className="rounded-lg shadow-md">
                    新建仪表盘
                </Button>
            </div>

            {dashboards.length === 0 ? (
                <Card className="rounded-2xl shadow-sm border-none bg-gray-50/50 py-12">
                    <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={
                            <Space direction="vertical" align="center">
                                <Text type="secondary">暂无仪表盘</Text>
                                <Button type="link">立即创建第一个仪表盘</Button>
                            </Space>
                        }
                    />
                </Card>
            ) : (
                <Row gutter={[24, 24]}>
                    <Col span={6}>
                        <Title level={4} className="mb-4">仪表盘列表</Title>
                        <Space direction="vertical" className="w-full">
                            {dashboards.map((db) => (
                                <Card
                                    key={db.id}
                                    hoverable
                                    className={`cursor-pointer rounded-xl border-2 transition-all duration-300 ${selectedDashboard?.id === db.id ? 'border-blue-500 bg-blue-50/30' : 'border-transparent'
                                        }`}
                                    onClick={() => setSelectedDashboard(db)}
                                    bodyStyle={{ padding: 16 }}
                                >
                                    <div className="flex items-center">
                                        <div className={`p-2 rounded-lg mr-3 ${selectedDashboard?.id === db.id ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                                            <DashboardOutlined />
                                        </div>
                                        <div>
                                            <div className="font-bold truncate max-w-[150px]">{db.title}</div>
                                            <div className="text-xs text-gray-400 mt-1 flex items-center">
                                                <CalendarOutlined className="mr-1" />
                                                {new Date(db.created_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </Space>
                    </Col>

                    <Col span={18}>
                        {selectedDashboard ? (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <Card className="rounded-2xl shadow-md border-none mb-6">
                                    <div className="flex justify-between items-center">
                                        <Space direction="vertical" size={2}>
                                            <Title level={3} className="!mb-0">{selectedDashboard.title}</Title>
                                            <Text type="secondary">{selectedDashboard.description}</Text>
                                        </Space>
                                        <Space>
                                            {selectedDashboard.is_public && <Tag color="green">公开</Tag>}
                                            <Button
                                                type="primary"
                                                icon={<PlusOutlined />}
                                                onClick={() => {
                                                    setEditingChart(null);
                                                    setEditorVisible(true);
                                                }}
                                            >
                                                添加图表
                                            </Button>
                                            <Button icon={<LayoutOutlined />}>编辑布局</Button>
                                        </Space>
                                    </div>
                                </Card>

                                <div className="grid grid-cols-12 gap-6">
                                    {(selectedDashboard.charts || []).map((chart) => (
                                        <div
                                            key={chart.id}
                                            className="col-span-12 lg:col-span-6 h-[400px] relative group"
                                        >
                                            <ChartCard chart={chart} />
                                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Space>
                                                    <Button
                                                        size="small"
                                                        icon={<EditOutlined />}
                                                        onClick={() => {
                                                            setEditingChart(chart);
                                                            setEditorVisible(true);
                                                        }}
                                                    />
                                                </Space>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center min-h-[400px] bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                                <Empty description="请从左侧选择一个仪表盘以查看详情" />
                            </div>
                        )}
                    </Col>
                </Row>
            )}

            <ChartEditor
                visible={editorVisible}
                dashboardId={selectedDashboard?.id}
                initialValues={editingChart}
                onCancel={() => setEditorVisible(false)}
                onSuccess={() => {
                    setEditorVisible(false);
                    fetchDashboards();
                }}
            />
        </div>
    );
};

export default Dashboards;

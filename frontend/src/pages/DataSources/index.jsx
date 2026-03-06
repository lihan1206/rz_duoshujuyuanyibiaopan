import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Card, Tag, Modal, message, Empty } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, DatabaseOutlined, ApiOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import DataSourceModal from './DataSourceModal';
import client from '../../api/client';

const { confirm } = Modal;
const TYPE_LABELS = {
    mysql: 'MySQL 数据库',
    postgres: 'PostgreSQL 数据库',
    mongodb: 'MongoDB 文档库',
    redis: 'Redis 缓存',
    api: 'HTTP API',
};

const TYPE_COLORS = {
    mysql: 'blue',
    postgres: 'geekblue',
    mongodb: 'green',
    redis: 'purple',
    api: 'cyan',
};

const DataSources = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await client.get('/data-sources/');
            setData(res);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = (record) => {
        confirm({
            title: '您确定要删除此数据源吗？',
            icon: <ExclamationCircleOutlined className="text-red-500" />,
            content: `数据源名称：${record.name}。删除后将无法恢复，且依赖此数据源的图表可能会失效。`,
            okText: '确定删除',
            okType: 'danger',
            cancelText: '取消',
            centered: true,
            onOk: async () => {
                try {
                    await client.delete(`/data-sources/${record.id}`);
                    message.success('数据源已删除');
                    fetchData();
                } catch (err) {
                    console.error(err);
                }
            },
        });
    };

    const columns = [
        {
            title: '名称',
            dataIndex: 'name',
            key: 'name',
            render: (text, record) => (
                <Space>
                    {record.type === 'api' ? <ApiOutlined /> : <DatabaseOutlined />}
                    <span className="font-medium">{text}</span>
                </Space>
            ),
        },
        {
            title: '类型',
            dataIndex: 'type',
            key: 'type',
            render: (type) => <Tag color={TYPE_COLORS[type] || 'default'}>{TYPE_LABELS[type] || type}</Tag>,
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'active' ? 'success' : 'default'}>
                    {status === 'active' ? '在线' : '离线'}
                </Tag>
            ),
        },
        {
            title: '创建时间',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (date) => new Date(date).toLocaleString('zh-CN'),
        },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => {
                            setEditingRecord(record);
                            setModalVisible(true);
                        }}
                    >
                        编辑
                    </Button>
                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(record)}
                    >
                        删除
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold">数据源管理</h2>
                    <p className="text-gray-500 mt-1">集成的外部数据源，支持数据库和 API</p>
                </div>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    size="large"
                    onClick={() => {
                        setEditingRecord(null);
                        setModalVisible(true);
                    }}
                >
                    添加数据源
                </Button>
            </div>

            <Card className="shadow-sm rounded-xl overflow-hidden" bodyStyle={{ padding: 0 }}>
                <Table
                    columns={columns}
                    dataSource={data}
                    loading={loading}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <Empty description="暂无数据源" /> }}
                />
            </Card>

            <DataSourceModal
                visible={modalVisible}
                initialValues={editingRecord}
                onCancel={() => {
                    setModalVisible(false);
                    setEditingRecord(null);
                }}
                onSuccess={() => {
                    setModalVisible(false);
                    setEditingRecord(null);
                    fetchData();
                }}
            />
        </div>
    );
};

export default DataSources;

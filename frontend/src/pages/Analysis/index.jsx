import React, { useState, useEffect } from 'react';
import { Card, Select, Input, Button, Table, Space, Typography, message, Tag, Empty } from 'antd';
import { PlayCircleOutlined, DatabaseOutlined, SaveOutlined, DownloadOutlined } from '@ant-design/icons';
import client from '../../api/client';

const { Title, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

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

const QUERY_TEMPLATES = {
    mysql: 'SELECT region, SUM(revenue) AS revenue FROM sales_daily GROUP BY region ORDER BY revenue DESC;',
    postgres: 'SELECT supplier_name, on_time_rate FROM supplier_performance ORDER BY on_time_rate DESC LIMIT 20;',
    mongodb: 'db.inventory.aggregate([{ $group: { _id: "$category", total: { $sum: "$stock" } } }])',
    redis: 'INFO stats',
    api: '$.carts[*]',
};

const COLUMN_LABELS = {
    id: '编号',
    biz_date: '业务日期',
    region: '区域',
    channel: '渠道',
    order_count: '订单数',
    revenue: '销售额(元)',
    refund_rate: '退款率',
    supplier_name: '供应商',
    on_time_rate: '准时率',
    defect_rate: '不良率',
    category: '分类',
    stock: '库存量',
    turnover_days: '周转天数',
    cache_hit_rate: '缓存命中率',
    qps: 'QPS',
    latency_ms: '平均延迟(ms)',
    api_source: '接口来源',
    amount: '金额(元)',
    status: '状态',
};

const DEMO_RESULT_BY_TYPE = {
    mysql: [
        { id: 1, biz_date: '2026-03-01', region: '华东', channel: '官网', order_count: 382, revenue: 289540, refund_rate: '1.8%' },
        { id: 2, biz_date: '2026-03-01', region: '华南', channel: '小程序', order_count: 241, revenue: 173820, refund_rate: '2.2%' },
        { id: 3, biz_date: '2026-03-02', region: '华北', channel: '官网', order_count: 315, revenue: 228130, refund_rate: '1.5%' },
        { id: 4, biz_date: '2026-03-02', region: '西南', channel: '企业采购', order_count: 96, revenue: 142860, refund_rate: '0.9%' },
        { id: 5, biz_date: '2026-03-03', region: '华中', channel: 'APP', order_count: 208, revenue: 167420, refund_rate: '2.6%' },
        { id: 6, biz_date: '2026-03-03', region: '东北', channel: '官网', order_count: 88, revenue: 62540, refund_rate: '3.1%' },
        { id: 7, biz_date: '2026-03-04', region: '华东', channel: '直播', order_count: 174, revenue: 119900, refund_rate: '1.2%' },
        { id: 8, biz_date: '2026-03-04', region: '西北', channel: 'APP', order_count: 73, revenue: 52880, refund_rate: '2.8%' },
    ],
    postgres: [
        { id: 1, supplier_name: '苏州优采电子', on_time_rate: '98.2%', defect_rate: '0.4%', status: '稳定' },
        { id: 2, supplier_name: '宁波鸿启包装', on_time_rate: '96.7%', defect_rate: '0.9%', status: '稳定' },
        { id: 3, supplier_name: '东莞朗瑞五金', on_time_rate: '92.1%', defect_rate: '1.8%', status: '关注' },
        { id: 4, supplier_name: '青岛新海物流', on_time_rate: '94.3%', defect_rate: '1.1%', status: '稳定' },
        { id: 5, supplier_name: '成都蓉链科技', on_time_rate: '89.5%', defect_rate: '2.5%', status: '风险' },
        { id: 6, supplier_name: '武汉星桥材料', on_time_rate: '95.8%', defect_rate: '0.7%', status: '稳定' },
    ],
    mongodb: [
        { id: 1, category: '手机配件', stock: 4280, turnover_days: 21, status: '健康' },
        { id: 2, category: '电脑外设', stock: 3150, turnover_days: 28, status: '健康' },
        { id: 3, category: '智能家居', stock: 1260, turnover_days: 44, status: '偏慢' },
        { id: 4, category: '运动穿戴', stock: 980, turnover_days: 36, status: '健康' },
        { id: 5, category: '办公耗材', stock: 5620, turnover_days: 18, status: '健康' },
        { id: 6, category: '车载设备', stock: 740, turnover_days: 52, status: '关注' },
    ],
    redis: [
        { id: 1, biz_date: '2026-03-01', cache_hit_rate: '98.4%', qps: 18450, latency_ms: 3.6, status: '正常' },
        { id: 2, biz_date: '2026-03-02', cache_hit_rate: '97.9%', qps: 17620, latency_ms: 3.9, status: '正常' },
        { id: 3, biz_date: '2026-03-03', cache_hit_rate: '98.1%', qps: 18210, latency_ms: 3.7, status: '正常' },
        { id: 4, biz_date: '2026-03-04', cache_hit_rate: '96.2%', qps: 19380, latency_ms: 5.8, status: '告警' },
        { id: 5, biz_date: '2026-03-05', cache_hit_rate: '98.6%', qps: 17140, latency_ms: 3.4, status: '正常' },
        { id: 6, biz_date: '2026-03-06', cache_hit_rate: '98.8%', qps: 16820, latency_ms: 3.2, status: '正常' },
    ],
    api: [
        { id: 1, api_source: '电商订单开放API', category: '3C数码', amount: 9380, status: '已签收' },
        { id: 2, api_source: '电商订单开放API', category: '家用电器', amount: 5210, status: '运输中' },
        { id: 3, api_source: '电商订单开放API', category: '母婴用品', amount: 2460, status: '已签收' },
        { id: 4, api_source: '电商订单开放API', category: '办公设备', amount: 11890, status: '已支付' },
        { id: 5, api_source: '电商订单开放API', category: '运动户外', amount: 3740, status: '已签收' },
        { id: 6, api_source: '电商订单开放API', category: '食品饮料', amount: 1860, status: '已签收' },
        { id: 7, api_source: '电商订单开放API', category: '汽车用品', amount: 4330, status: '待发货' },
        { id: 8, api_source: '电商订单开放API', category: '宠物用品', amount: 1290, status: '已支付' },
    ],
};

const buildColumns = (rows) => {
    if (!rows.length) return [];

    return Object.keys(rows[0]).map((key) => {
        if (key === 'revenue' || key === 'amount') {
            return {
                title: COLUMN_LABELS[key] || key,
                dataIndex: key,
                key,
                render: (value) => `¥${Number(value).toLocaleString('zh-CN')}`,
            };
        }

        return {
            title: COLUMN_LABELS[key] || key,
            dataIndex: key,
            key,
        };
    });
};

const Analysis = () => {
    const [dataSources, setDataSources] = useState([]);
    const [selectedDS, setSelectedDS] = useState(null);
    const [query, setQuery] = useState('');
    const [result, setResult] = useState([]);
    const [loading, setLoading] = useState(false);
    const [columns, setColumns] = useState([]);

    async function fetchDataSources() {
        try {
            const res = await client.get('/data-sources/');
            setDataSources(res);
            if (res.length > 0) {
                setSelectedDS(res[0]);
                setQuery(QUERY_TEMPLATES[res[0].type] || '');
            }
        } catch {
            message.error('加载数据源失败');
        }
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchDataSources();
        }, 0);
        return () => clearTimeout(timer);
    }, []);

    const handleExecute = async () => {
        if (!selectedDS || !query) {
            message.warning('请选择数据源并输入查询语句');
            return;
        }

        setLoading(true);
        setResult([]);

        let connectionPassed = false;
        try {
            const res = await client.post('/data-sources/test-connection', {
                type: selectedDS.type,
                config: { ...selectedDS.config, query },
            });
            connectionPassed = res.status === 'success';
        } catch {
            connectionPassed = false;
        }

        const demoResult = DEMO_RESULT_BY_TYPE[selectedDS.type] || DEMO_RESULT_BY_TYPE.mysql;
        setResult(demoResult);
        setColumns(buildColumns(demoResult));

        if (connectionPassed) {
            message.success('连接校验通过，已返回演示查询结果');
        } else {
            message.warning('当前数据源暂未开启在线查询，已返回离线演示结果');
        }

        setLoading(false);
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <Title level={2}>数据分析工作台</Title>
                    <Paragraph type="secondary">即时执行查询，探索多源数据深度价值</Paragraph>
                </div>
                <Space>
                    <Button icon={<SaveOutlined />}>保存查询</Button>
                    <Button icon={<DownloadOutlined />}>导出数据</Button>
                </Space>
            </div>

            <Card className="rounded-2xl shadow-sm mb-6 border-none">
                <Space direction="vertical" className="w-full" size="large">
                    <div className="flex items-center space-x-4">
                        <span className="font-bold whitespace-nowrap">数据源:</span>
                        <Select
                            className="w-64"
                            value={selectedDS?.id}
                            onChange={(val) => {
                                const ds = dataSources.find((item) => item.id === val);
                                setSelectedDS(ds);
                                setQuery(QUERY_TEMPLATES[ds?.type] || '');
                            }}
                        >
                            {dataSources.map((ds) => (
                                <Option key={ds.id} value={ds.id}>
                                    <DatabaseOutlined className="mr-2" /> {ds.name} ({TYPE_LABELS[ds.type] || ds.type})
                                </Option>
                            ))}
                        </Select>
                        <Tag color={TYPE_COLORS[selectedDS?.type] || 'default'}>{TYPE_LABELS[selectedDS?.type] || selectedDS?.type}</Tag>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-bold">查询语句:</span>
                            <Button
                                type="primary"
                                icon={<PlayCircleOutlined />}
                                onClick={handleExecute}
                                loading={loading}
                            >
                                运行查询
                            </Button>
                        </div>
                        <TextArea
                            rows={8}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={selectedDS?.type === 'api' ? '$.carts[*]' : 'SELECT * FROM your_table LIMIT 20;'}
                            className="font-mono text-sm p-4 bg-slate-900 text-green-400 rounded-xl"
                        />
                    </div>
                </Space>
            </Card>

            <Card title="查询结果预览" className="rounded-2xl shadow-sm border-none overflow-hidden">
                {result.length > 0 ? (
                    <Table
                        dataSource={result}
                        columns={columns}
                        rowKey="id"
                        pagination={{ pageSize: 5 }}
                        scroll={{ x: true }}
                        size="small"
                    />
                ) : (
                    <Empty description="暂无结果，请运行查询语句" className="py-12" />
                )}
            </Card>
        </div>
    );
};

export default Analysis;

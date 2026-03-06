import React, { useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Spin, Empty, Typography } from 'antd';
import client from '../../api/client';

const { Text } = Typography;

const ChartCard = ({ chart }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchChartData = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await client.get(`/dashboards/charts/${chart.id}/data`);
                setData(res.data);
            } catch (err) {
                setError(err.message || '获取数据失败');
            } finally {
                setLoading(false);
            }
        };

        if (chart.id) {
            fetchChartData();
        }
    }, [chart.id]);

    const getOption = () => {
        if (!data) return {};

        const type = chart.type;
        const config = chart.config;

        // Basic charting logic based on type
        if (type === 'line' || type === 'bar') {
            const xAxisData = Array.isArray(data) ? data.map(item => item[config.xAxis]) : [];
            const seriesData = Array.isArray(data) ? data.map(item => item[config.yAxis]) : [];

            return {
                tooltip: { trigger: 'axis' },
                xAxis: { type: 'category', data: xAxisData },
                yAxis: { type: 'value' },
                series: [{
                    data: seriesData,
                    type: type,
                    smooth: true,
                    itemStyle: { color: '#2563eb' }
                }]
            };
        }

        if (type === 'pie') {
            const pieData = Array.isArray(data) ? data.map(item => ({
                value: item[config.valueField],
                name: item[config.nameField]
            })) : [];

            return {
                tooltip: { trigger: 'item' },
                series: [{
                    type: 'pie',
                    radius: '50%',
                    data: pieData,
                }]
            };
        }

        return {};
    };

    return (
        <Card
            title={chart.title}
            className="h-full shadow-sm rounded-xl overflow-hidden hover:shadow-md transition-shadow"
            bodyStyle={{ height: 'calc(100% - 57px)', padding: 16 }}
        >
            {loading ? (
                <div className="flex items-center justify-center h-full">
                    <Spin />
                </div>
            ) : error ? (
                <div className="flex items-center justify-center h-full">
                    <Text type="danger">{error}</Text>
                </div>
            ) : data ? (
                <ReactECharts
                    option={getOption()}
                    style={{ height: '100%', width: '100%' }}
                    opts={{ renderer: 'svg' }}
                />
            ) : (
                <div className="flex items-center justify-center h-full">
                    <Empty description="暂无数据" />
                </div>
            )}
        </Card>
    );
};

export default ChartCard;

import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Button, message, Divider, Alert } from 'antd';
import { BarChartOutlined, LineChartOutlined, PieChartOutlined, DatabaseOutlined } from '@ant-design/icons';
import client from '../../api/client';

const { Option } = Select;
const { TextArea } = Input;

const ChartEditor = ({ visible, onCancel, onSuccess, dashboardId, initialValues }) => {
    const [form] = Form.useForm();
    const [dataSources, setDataSources] = useState([]);
    const [loading, setLoading] = useState(false);
    const [testLoading, setTestLoading] = useState(false);

    useEffect(() => {
        if (visible) {
            fetchDataSources();
            if (initialValues) {
                // Serialize config object to JSON string for the textarea
                form.setFieldsValue({
                    ...initialValues,
                    config: typeof initialValues.config === 'object'
                        ? JSON.stringify(initialValues.config, null, 2)
                        : initialValues.config || '{"xAxis": "label", "yAxis": "value"}',
                });
            } else {
                form.resetFields();
                form.setFieldsValue({
                    type: 'bar',
                    config: '{"xAxis": "label", "yAxis": "value"}'
                });
            }
        }
    }, [visible, initialValues, form]);

    const fetchDataSources = async () => {
        try {
            const res = await client.get('/data-sources/');
            setDataSources(res);
        } catch {
            message.error('加载数据源失败');
        }
    };

    const handleTestQuery = async () => {
        try {
            await form.validateFields(['data_source_id', 'query']);
            setTestLoading(true);
            message.info('正在验证查询...');
        } catch {
            // validation failed
        } finally {
            setTestLoading(false);
        }
    };

    const onFinish = async (values) => {
        setLoading(true);
        try {
            // Parse the config JSON string back to an object before submitting
            let config = values.config;
            try {
                config = JSON.parse(values.config);
            } catch {
                message.error('图表配置格式错误，请输入有效的 JSON');
                setLoading(false);
                return;
            }

            const payload = { ...values, config };

            if (initialValues?.id) {
                await client.put(`/dashboards/charts/${initialValues.id}`, payload);
                message.success('图表更新成功');
            } else {
                await client.post(`/dashboards/${dashboardId}/charts`, payload);
                message.success('图表添加成功');
            }
            onSuccess();
        } catch (err) {
            message.error('操作失败: ' + (err.response?.data?.detail || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={initialValues ? "编辑图表" : "添加图表"}
            open={visible}
            onCancel={onCancel}
            onOk={() => form.submit()}
            confirmLoading={loading}
            width={700}
            centered
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
            >
                <div className="grid grid-cols-2 gap-4">
                    <Form.Item
                        name="title"
                        label="图表名称"
                        rules={[{ required: true, message: '请输入图表名称' }]}
                    >
                        <Input placeholder="例如：月度销售额趋势" />
                    </Form.Item>

                    <Form.Item
                        name="type"
                        label="图表类型"
                        rules={[{ required: true }]}
                    >
                        <Select>
                            <Option value="bar"><BarChartOutlined /> 柱状图</Option>
                            <Option value="line"><LineChartOutlined /> 折线图</Option>
                            <Option value="pie"><PieChartOutlined /> 饼图</Option>
                        </Select>
                    </Form.Item>
                </div>

                <Form.Item
                    name="data_source_id"
                    label="选择数据源"
                    rules={[{ required: true, message: '请选择数据源' }]}
                >
                    <Select placeholder="请选择有效的数据源">
                        {dataSources.map(ds => (
                            <Option key={ds.id} value={ds.id}>
                                <DatabaseOutlined /> {ds.name} ({ds.type})
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    name="query"
                    label="查询语句 (SQL 或 JSONPath)"
                    extra="MySQL 请填写 SQL；API 请填写 JSONPath（如 $.data[*]）"
                    rules={[{ required: true, message: '请输入查询语句' }]}
                >
                    <TextArea
                        rows={4}
                        placeholder="SELECT * FROM table ..."
                        className="font-mono text-sm"
                    />
                </Form.Item>

                <Form.Item
                    name="config"
                    label='图表配置 (JSON)'
                    extra='柱状/折线图需要 xAxis 和 yAxis；饼图需要 nameField 和 valueField'
                    rules={[{ required: true, message: '请输入图表配置' }]}
                >
                    <TextArea
                        rows={3}
                        placeholder='{"xAxis": "field1", "yAxis": "field2"}'
                        className="font-mono text-sm"
                    />
                </Form.Item>

                <Divider plain />

                <Alert
                    message="配置建议"
                    description="确保查询结果包含配置中指定的字段名。柱状图和折线图需要 xAxis/yAxis；饼图需要 nameField/valueField。"
                    type="info"
                    showIcon
                    className="mb-3"
                />

                <Button
                    onClick={handleTestQuery}
                    loading={testLoading}
                    icon={<DatabaseOutlined />}
                >
                    验证查询结果
                </Button>
            </Form>
        </Modal>
    );
};

export default ChartEditor;

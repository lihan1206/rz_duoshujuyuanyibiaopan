import React, { useState } from 'react';
import { Modal, Form, Input, Select, Button, Space, message } from 'antd';
import client from '../../api/client';

const { Option } = Select;

const DataSourceModal = ({ visible, onCancel, onSuccess, initialValues }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [testing, setTesting] = useState(false);
    const [type, setType] = useState(initialValues?.type || 'mysql');

    const onTestConnection = async () => {
        try {
            const values = await form.validateFields();
            setTesting(true);
            const res = await client.post('/data-sources/test-connection', {
                type: values.type,
                config: values.config,
            });
            if (res.status === 'success') {
                message.success('连接成功！');
            } else {
                message.error(res.message || '连接失败');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setTesting(false);
        }
    };

    const onFinish = async (values) => {
        setLoading(true);
        try {
            if (initialValues?.id) {
                await client.put(`/data-sources/${initialValues.id}`, values);
                message.success('更新成功');
            } else {
                await client.post('/data-sources/', values);
                message.success('创建成功');
            }
            onSuccess();
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={initialValues?.id ? '编辑数据源' : '添加数据源'}
            open={visible}
            onCancel={onCancel}
            footer={null}
            width={600}
        >
            <Form
                form={form}
                layout="vertical"
                initialValues={initialValues || { type: 'mysql' }}
                onFinish={onFinish}
            >
                <Form.Item
                    name="name"
                    label="数据源名称"
                    rules={[{ required: true, message: '请输入数据源名称' }]}
                >
                    <Input placeholder="例如：生产数据库" />
                </Form.Item>

                <Form.Item
                    name="type"
                    label="数据源类型"
                    rules={[{ required: true, message: '请选择数据源类型' }]}
                >
                    <Select onChange={(val) => setType(val)}>
                        <Option value="mysql">MySQL</Option>
                        <Option value="postgres">PostgreSQL</Option>
                        <Option value="mongodb">MongoDB</Option>
                        <Option value="redis">Redis</Option>
                        <Option value="api">Rest API</Option>
                    </Select>
                </Form.Item>

                {/* Dynamic configuration fields based on type */}
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                    <h4 className="mb-4 font-medium">连接配置</h4>
                    {type === 'mysql' || type === 'postgres' ? (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <Form.Item name={['config', 'host']} label="主机" rules={[{ required: true }]}>
                                    <Input placeholder="localhost" />
                                </Form.Item>
                                <Form.Item name={['config', 'port']} label="端口" rules={[{ required: true }]}>
                                    <Input placeholder={type === 'mysql' ? '3306' : '5432'} />
                                </Form.Item>
                            </div>
                            <Form.Item name={['config', 'database']} label="数据库名" rules={[{ required: true }]}>
                                <Input />
                            </Form.Item>
                            <div className="grid grid-cols-2 gap-4">
                                <Form.Item name={['config', 'user']} label="用户名" rules={[{ required: true }]}>
                                    <Input />
                                </Form.Item>
                                <Form.Item name={['config', 'password']} label="密码" rules={[{ required: true }]}>
                                    <Input.Password />
                                </Form.Item>
                            </div>
                        </>
                    ) : type === 'api' ? (
                        <>
                            <Form.Item name={['config', 'url']} label="API URL" rules={[{ required: true, type: 'url' }]}>
                                <Input placeholder="https://api.example.com/data" />
                            </Form.Item>
                            <Form.Item name={['config', 'method']} label="请求方法" initialValue="GET">
                                <Select>
                                    <Option value="GET">GET</Option>
                                    <Option value="POST">POST</Option>
                                </Select>
                            </Form.Item>
                        </>
                    ) : null}
                </div>

                <Form.Item>
                    <Space className="w-full justify-end">
                        <Button onClick={onCancel}>取消</Button>
                        <Button loading={testing} onClick={onTestConnection}>
                            测试连接
                        </Button>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            确定
                        </Button>
                    </Space>
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default DataSourceModal;

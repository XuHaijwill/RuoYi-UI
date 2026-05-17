import React from 'react';
import { Modal, Form, Input, Select, InputNumber, Switch } from 'antd';
import { useIntl } from '@umijs/max';

const { TextArea } = Input;
const { Option } = Select;

interface UpdateFormProps {
  visible: boolean;
  values: API.System.Service;
  onSubmit: (values: API.System.Service) => Promise<void>;
  onCancel: () => void;
}

const UpdateForm: React.FC<UpdateFormProps> = (props) => {
  const { visible, values, onSubmit, onCancel } = props;
  const [form] = Form.useForm();
  const intl = useIntl();

  React.useEffect(() => {
    form.setFieldsValue({
      ...values,
    });
  }, [form, values]);

  const handleSubmit = async () => {
    const fieldsValue = await form.validateFields();
    onSubmit({
      ...values,
      ...fieldsValue,
    });
  };

  return (
    <Modal
      width={640}
      bodyStyle={{ padding: '32px 32px 24px' }}
      destroyOnClose
      title={values.serviceId ? '编辑服务' : '新建服务'}
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      okText="保存"
      cancelText="取消"
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={values}
      >
        <Form.Item
          name="serviceName"
          label="服务名称"
          rules={[
            {
              required: true,
              message: '请输入服务名称',
            },
          ]}
        >
          <Input placeholder="例如：云服务器ECS" />
        </Form.Item>
        
        <Form.Item
          name="serviceCode"
          label="服务编码"
          rules={[
            {
              required: true,
              message: '请输入服务编码',
            },
            {
              pattern: /^[a-z_]+$/,
              message: '只允许小写字母和下划线',
            },
          ]}
        >
          <Input placeholder="例如：cloud_server" disabled={!!values.serviceId} />
        </Form.Item>
        
        <Form.Item
          name="provider"
          label="服务提供商"
          rules={[
            {
              required: true,
              message: '请选择服务提供商',
            },
          ]}
        >
          <Select placeholder="请选择">
            <Option value="阿里云">阿里云</Option>
            <Option value="腾讯云">腾讯云</Option>
            <Option value="百度AI">百度AI</Option>
            <Option value="华为云">华为云</Option>
            <Option value="AWS">AWS</Option>
            <Option value="Azure">Azure</Option>
            <Option value="自研">自研</Option>
            <Option value="其他">其他</Option>
          </Select>
        </Form.Item>
        
        <Form.Item
          name="description"
          label="服务描述"
        >
          <TextArea rows={3} placeholder="描述该服务的用途和特点" />
        </Form.Item>
        
        <Form.Item
          name="endpoint"
          label="服务端点"
          rules={[
            {
              type: 'url',
              message: '请输入有效的URL',
            },
          ]}
        >
          <Input placeholder="例如：https://ecs.aliyun.com" />
        </Form.Item>
        
        <Form.Item
          name="price"
          label="价格（元）"
          initialValue={0}
        >
          <InputNumber 
            min={0} 
            precision={2} 
            style={{ width: '100%' }}
            placeholder="0.00"
          />
        </Form.Item>
        
        <Form.Item
          name="sla"
          label="服务等级协议（SLA）"
        >
          <TextArea rows={3} placeholder="例如：99.9%可用性，7x24小时技术支持" />
        </Form.Item>
        
        <Form.Item
          name="icon"
          label="图标URL"
        >
          <Input placeholder="例如：https://example.com/icon.png" />
        </Form.Item>
        
        <Form.Item
          name="sortOrder"
          label="排序号"
          initialValue={0}
        >
          <InputNumber min={0} max={999} style={{ width: '100%' }} />
        </Form.Item>
        
        <Form.Item
          name="status"
          label="状态"
          rules={[
            {
              required: true,
              message: '请选择状态',
            },
          ]}
        >
          <Select placeholder="请选择">
            <Option value="0">正常</Option>
            <Option value="1">停用</Option>
          </Select>
        </Form.Item>
        
        <Form.Item
          name="remark"
          label="备注"
        >
          <TextArea rows={2} placeholder="备注信息" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default UpdateForm;

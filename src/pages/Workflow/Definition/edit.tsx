import React from 'react';
import { Modal, Form, Input, Select, InputNumber } from 'antd';
import { useIntl, FormattedMessage } from '@umijs/max';

const { TextArea } = Input;
const { Option } = Select;

interface UpdateFormProps {
  visible: boolean;
  values: API.Workflow.Definition;
  onSubmit: (values: API.Workflow.Definition) => Promise<void>;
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
      steps: fieldsValue.steps ? JSON.parse(fieldsValue.steps) : undefined,
      variablesSchema: fieldsValue.variablesSchema ? JSON.parse(fieldsValue.variablesSchema) : undefined,
      timeouts: fieldsValue.timeouts ? JSON.parse(fieldsValue.timeouts) : undefined,
    });
  };

  return (
    <Modal
      width={640}
      bodyStyle={{ padding: '32px 32px 24px' }}
      destroyOnClose
      title={values.definitionId ? '编辑流程定义' : '新建流程定义'}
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
          name="definitionKey"
          label="流程键"
          rules={[
            {
              required: true,
              message: '请输入流程键',
            },
            {
              pattern: /^[a-zA-Z0-9_-]+$/,
              message: '只允许字母、数字、下划线和连字符',
            },
          ]}
        >
          <Input placeholder="例如：order_approval_v1" disabled={!!values.definitionId} />
        </Form.Item>
        
        <Form.Item
          name="name"
          label="流程名称"
          rules={[
            {
              required: true,
              message: '请输入流程名称',
            },
          ]}
        >
          <Input placeholder="例如：订单审批流程" />
        </Form.Item>
        
        <Form.Item
          name="description"
          label="流程描述"
        >
          <TextArea rows={3} placeholder="描述该流程的用途和范围" />
        </Form.Item>
        
        <Form.Item
          name="contextType"
          label="业务类型"
          rules={[
            {
              required: true,
              message: '请选择业务类型',
            },
          ]}
        >
          <Select placeholder="请选择">
            <Option value="order">订单</Option>
            <Option value="purchase">采购</Option>
            <Option value="leave">请假</Option>
            <Option value="expense">报销</Option>
            <Option value="contract">合同</Option>
            <Option value="other">其他</Option>
          </Select>
        </Form.Item>
        
        <Form.Item
          name="version"
          label="版本号"
          initialValue={1}
          rules={[
            {
              required: true,
              message: '请输入版本号',
            },
          ]}
        >
          <InputNumber min={1} max={100} style={{ width: '100%' }} />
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
            <Option value="D">草稿</Option>
            <Option value="E">已启用</Option>
            <Option value="S">已停用</Option>
          </Select>
        </Form.Item>
        
        <Form.Item
          name="steps"
          label="步骤配置（JSON）"
          extra="配置流程步骤，示例：[{&quot;stepId&quot;:&quot;submit&quot;,&quot;name&quot;:&quot;提交申请&quot;,&quot;type&quot;:&quot;START&quot;,&quot;next&quot;:&quot;review&quot;}]"
        >
          <TextArea 
            rows={6} 
            placeholder='[{"stepId":"submit","name":"提交申请","type":"START","next":"review"},{"stepId":"review","name":"主管审批","type":"MANUAL","approver":"manager","timeout":86400,"next":"end"},{"stepId":"end","name":"流程结束","type":"END"}]'
          />
        </Form.Item>
        
        <Form.Item
          name="variablesSchema"
          label="变量定义（JSON）"
          extra="定义流程变量schema"
        >
          <TextArea 
            rows={4} 
            placeholder='{"orderId":{"type":"number","required":true},"amount":{"type":"number","required":true}}'
          />
        </Form.Item>
        
        <Form.Item
          name="timeouts"
          label="超时配置（JSON）"
          extra="配置各步骤的超时时间（秒）"
        >
          <TextArea 
            rows={3} 
            placeholder='{"review":86400,"finance":172800}'
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default UpdateForm;

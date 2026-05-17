import React, { useState, useEffect } from 'react';
import { useSearchParams } from '@umijs/max';
import { 
  Card, 
  Descriptions, 
  Tag, 
  Timeline, 
  Space, 
  Button, 
  Modal,
  Divider,
  Alert,
  message,
  Spin
} from 'antd';
import { 
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  HistoryOutlined,
  StopOutlined
} from '@ant-design/icons';
import { 
  getInstance, 
  getInstanceHistory, 
  getInstanceTasks,
  cancelInstance 
} from '@/services/workflow/instance';
import { agreeTask, rejectTask, transferTask } from '@/services/workflow/task';

const { confirm } = Modal;

const statusColorMap = {
  R: 'processing',
  C: 'success',
  A: 'error',
  T: 'warning',
};

const statusTextMap = {
  R: '运行中',
  C: '已完成',
  A: '已取消',
  T: '已超时',
};

const InstanceDetail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const instanceId = searchParams.get('id');
  const [instance, setInstance] = useState<API.Workflow.Instance>();
  const [history, setHistory] = useState<API.Workflow.History[]>([]);
  const [activeTask, setActiveTask] = useState<API.Workflow.Task>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [instanceId]);

  const loadData = async () => {
    if (!instanceId) return;
    setLoading(true);
    try {
      const [instRes, histRes, taskRes] = await Promise.all([
        getInstance(Number(instanceId)),
        getInstanceHistory(Number(instanceId)),
        getInstanceTasks(Number(instanceId)),
      ]);
      setInstance(instRes.data);
      setHistory(histRes.data || []);
      setActiveTask(taskRes.data);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!instanceId) return;
    const hide = message.loading('正在取消流程');
    try {
      await cancelInstance(Number(instanceId));
      hide();
      message.success('流程已取消');
      loadData();
    } catch (error) {
      hide();
      message.error('取消失败');
    }
  };

  const handleApprove = async () => {
    if (!activeTask?.taskId) return;
    const hide = message.loading('正在审批');
    try {
      await agreeTask(activeTask.taskId);
      hide();
      message.success('审批成功');
      loadData();
    } catch (error) {
      hide();
      message.error('审批失败');
    }
  };

  const handleReject = async () => {
    if (!activeTask?.taskId) return;
    confirm({
      title: '确认拒绝？',
      icon: <ExclamationCircleOutlined />,
      content: '拒绝将终止此流程，此操作不可恢复',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        const hide = message.loading('正在处理');
        try {
          await rejectTask(activeTask.taskId!);
          hide();
          message.success('已拒绝');
          loadData();
        } catch (error) {
          hide();
          message.error('操作失败');
        }
      },
    });
  };

  if (loading) {
    return (
      <Card>
        <Spin size="large" />
      </Card>
    );
  }

  if (!instance) {
    return (
      <Card>
        <Alert message="未找到流程实例" type="error" />
      </Card>
    );
  }

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card title="流程实例信息" bordered={false}>
        <Descriptions column={2} bordered>
          <Descriptions.Item label="实例ID">{instance.instanceId}</Descriptions.Item>
          <Descriptions.Item label="流程键">{instance.definitionKey}</Descriptions.Item>
          <Descriptions.Item label="业务键">{instance.businessKey}</Descriptions.Item>
          <Descriptions.Item label="业务类型">{instance.contextType}</Descriptions.Item>
          <Descriptions.Item label="当前步骤">{instance.currentStep}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={statusColorMap[instance.status || 'R']}>
              {statusTextMap[instance.status || 'R']}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="优先级">{instance.priority || 0}</Descriptions.Item>
          <Descriptions.Item label="发起人">{instance.createdBy}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{instance.createTime}</Descriptions.Item>
          <Descriptions.Item label="结束时间">{instance.endTime || '-'}</Descriptions.Item>
          <Descriptions.Item label="到期时间">{instance.expireTime || '-'}</Descriptions.Item>
        </Descriptions>
        
        {instance.status === 'R' && (
          <>
            <Divider />
            <Space>
              <Button 
                danger 
                icon={<StopOutlined />}
                onClick={() => {
                  confirm({
                    title: '确认取消流程？',
                    icon: <ExclamationCircleOutlined />,
                    content: '此操作不可恢复',
                    okText: '确认',
                    cancelText: '取消',
                    onOk: handleCancel,
                  });
                }}
              >
                取消流程
              </Button>
            </Space>
          </>
        )}
      </Card>

      {activeTask && instance.status === 'R' && (
        <Card title="当前待办任务" bordered={false}>
          <Descriptions column={2} bordered>
            <Descriptions.Item label="任务ID">{activeTask.taskId}</Descriptions.Item>
            <Descriptions.Item label="任务名称">{activeTask.taskName}</Descriptions.Item>
            <Descriptions.Item label="步骤ID">{activeTask.stepId}</Descriptions.Item>
            <Descriptions.Item label="负责人">{activeTask.assignee || '-'}</Descriptions.Item>
            <Descriptions.Item label="负责角色">{activeTask.assigneeRole || '-'}</Descriptions.Item>
            <Descriptions.Item label="到期时间">{activeTask.dueTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{activeTask.createTime}</Descriptions.Item>
            <Descriptions.Item label="优先级">
              <Tag color={activeTask.priority && activeTask.priority >= 50 ? 'red' : 'green'}>
                {activeTask.priority || 0}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
          
          <Divider />
          <Space>
            <Button type="primary" icon={<CheckCircleOutlined />} onClick={handleApprove}>
              同意
            </Button>
            <Button danger icon={<CloseCircleOutlined />} onClick={handleReject}>
              拒绝
            </Button>
          </Space>
        </Card>
      )}

      <Card title="执行历史" bordered={false} extra={<HistoryOutlined />}>
        <Timeline>
          {history.map((item) => (
            <Timeline.Item 
              key={item.historyId}
              color={item.action === 'approve' ? 'green' : item.action === 'reject' ? 'red' : 'blue'}
            >
              <div>
                <Tag color="blue">{item.stepName}</Tag>
                <Tag>{item.action}</Tag>
                <span style={{ marginLeft: 8 }}>
                  {item.operator} - {item.operateTime}
                </span>
              </div>
              {item.remark && <div style={{ marginTop: 4, color: '#666' }}>{item.remark}</div>}
              {item.durationMs && (
                <div style={{ marginTop: 4, fontSize: 12, color: '#999' }}>
                  耗时：{(item.durationMs / 1000).toFixed(1)}秒
                </div>
              )}
            </Timeline.Item>
          ))}
        </Timeline>
      </Card>
    </Space>
  );
};

export default InstanceDetail;

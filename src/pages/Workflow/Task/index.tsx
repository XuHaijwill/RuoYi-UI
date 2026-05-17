import React, { useRef, useState } from 'react';
import { Card, Space, Tag, Modal, message, Input, Button } from 'antd';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { 
  CheckCircleOutlined,
  CloseCircleOutlined,
  SwapOutlined,
  ExclamationCircleOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { getMyTaskList, agreeTask, rejectTask, transferTask } from '@/services/workflow/task';
import { history } from '@umijs/max';

const { confirm } = Modal;
const { TextArea } = Input;

const statusColorMap = {
  P: 'processing',
  D: 'success',
  C: 'default',
  E: 'warning',
};

const statusTextMap = {
  P: '待办',
  D: '已完成',
  C: '已取消',
  E: '已超时',
};

const TaskList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [comment, setComment] = useState('');
  const [transferModalVisible, setTransferModalVisible] = useState(false);
  const [currentTaskId, setCurrentTaskId] = useState<number>();
  const [newAssignee, setNewAssignee] = useState('');

  const handleApprove = async (taskId: number) => {
    const hide = message.loading('正在审批');
    try {
      await agreeTask(taskId, { comment });
      hide();
      message.success('审批成功');
      actionRef.current?.reload();
    } catch (error) {
      hide();
      message.error('审批失败');
    }
  };

  const handleReject = async (taskId: number) => {
    confirm({
      title: '确认拒绝？',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>拒绝将终止此流程，此操作不可恢复</p>
          <TextArea 
            rows={3} 
            placeholder="请输入拒绝原因（可选）"
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
      ),
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        const hide = message.loading('正在处理');
        try {
          await rejectTask(taskId, { comment });
          hide();
          message.success('已拒绝');
          actionRef.current?.reload();
        } catch (error) {
          hide();
          message.error('操作失败');
        }
      },
    });
  };

  const handleTransfer = async () => {
    if (!currentTaskId || !newAssignee) {
      message.warning('请输入新负责人');
      return;
    }
    const hide = message.loading('正在转交');
    try {
      await transferTask(currentTaskId, newAssignee);
      hide();
      message.success('转交成功');
      setTransferModalVisible(false);
      setNewAssignee('');
      actionRef.current?.reload();
    } catch (error) {
      hide();
      message.error('转交失败');
    }
  };

  const columns: ProColumns<API.Workflow.Task>[] = [
    {
      title: '任务ID',
      dataIndex: 'taskId',
      hideInSearch: true,
      hideInTable: true,
    },
    {
      title: '任务名称',
      dataIndex: 'taskName',
      width: 200,
      render: (_, record) => (
        <a onClick={() => history.push(`/workflow/instance/detail?id=${record.instanceId}`)}>
          {record.taskName}
        </a>
      ),
    },
    {
      title: '流程键',
      dataIndex: 'instanceId',
      hideInSearch: true,
      width: 120,
    },
    {
      title: '步骤ID',
      dataIndex: 'stepId',
      hideInSearch: true,
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInSearch: false,
      width: 100,
      valueEnum: {
        P: { text: '待办', status: 'Processing' },
        D: { text: '已完成', status: 'Success' },
        C: { text: '已取消', status: 'Default' },
        E: { text: '已超时', status: 'Warning' },
      },
      render: (_, record) => (
        <Tag color={statusColorMap[record.status || 'P']}>
          {statusTextMap[record.status || 'P']}
        </Tag>
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      hideInSearch: true,
      width: 80,
      render: (_, record) => {
        const priority = record.priority || 0;
        const color = priority >= 50 ? 'red' : priority >= 20 ? 'orange' : 'green';
        return <Tag color={color}>{priority}</Tag>;
      },
    },
    {
      title: '到期时间',
      dataIndex: 'dueTime',
      valueType: 'dateTime',
      hideInSearch: true,
      width: 180,
      render: (_, record) => {
        if (!record.dueTime) return '-';
        const dueDate = new Date(record.dueTime);
        const isExpired = dueDate < new Date();
        return (
          <span style={{ color: isExpired ? 'red' : 'inherit' }}>
            {record.dueTime}
          </span>
        );
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      hideInSearch: true,
      width: 180,
    },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 250,
      render: (_, record) => {
        if (record.status !== 'P') {
          return (
            <a onClick={() => history.push(`/workflow/instance/detail?id=${record.instanceId}`)}>
              <EyeOutlined /> 查看
            </a>
          );
        }
        return (
          <Space>
            <a onClick={() => handleApprove(record.taskId!)}>
              <CheckCircleOutlined style={{ color: '#52c41a' }} /> 同意
            </a>
            <a onClick={() => handleReject(record.taskId!)}>
              <CloseCircleOutlined style={{ color: '#ff4d4f' }} /> 拒绝
            </a>
            <a
              onClick={() => {
                setCurrentTaskId(record.taskId);
                setTransferModalVisible(true);
              }}
            >
              <SwapOutlined /> 转交
            </a>
          </Space>
        );
      },
    },
  ];

  return (
    <>
      <Card bordered={false}>
        <ProTable<API.Workflow.Task, API.Workflow.TaskListParams>
          headerTitle="我的待办任务"
          actionRef={actionRef}
          rowKey="taskId"
          columns={columns}
          request={(params) => {
            return getMyTaskList({
              ...params,
              page: params.current,
              size: params.pageSize,
            } as API.Workflow.TaskListParams);
          }}
          pagination={{
            defaultPageSize: 10,
            showSizeChanger: true,
          }}
        />
      </Card>

      <Modal
        title="转交任务"
        open={transferModalVisible}
        onCancel={() => {
          setTransferModalVisible(false);
          setNewAssignee('');
        }}
        onOk={handleTransfer}
        okText="确认"
        cancelText="取消"
      >
        <div style={{ marginBottom: 16 }}>
          <p>请输入新负责人的用户名：</p>
          <Input 
            placeholder="例如：zhangsan"
            value={newAssignee}
            onChange={(e) => setNewAssignee(e.target.value)}
          />
        </div>
      </Modal>
    </>
  );
};

export default TaskList;

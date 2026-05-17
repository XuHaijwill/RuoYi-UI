import React, { useState, useRef } from 'react';
import { useIntl } from '@umijs/max';
import { Card, Space, Tag, Modal, message, Button } from 'antd';
import { 
  ActionType, 
  ProColumns, 
  ProTable 
} from '@ant-design/pro-components';
import { 
  EyeOutlined,
  StopOutlined,
  ExclamationCircleOutlined 
} from '@ant-design/icons';
import { getInstanceList, cancelInstance } from '@/services/workflow/instance';
import { history } from '@umijs/max';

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

const InstanceList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const intl = useIntl();

  const handleCancel = async (instanceId: number) => {
    const hide = message.loading('正在取消流程');
    try {
      await cancelInstance(instanceId);
      hide();
      message.success('流程已取消');
      actionRef.current?.reload();
    } catch (error) {
      hide();
      message.error('取消失败');
    }
  };

  const columns: ProColumns<API.Workflow.Instance>[] = [
    {
      title: '实例ID',
      dataIndex: 'instanceId',
      hideInSearch: true,
      hideInTable: true,
    },
    {
      title: '流程键',
      dataIndex: 'definitionKey',
      width: 180,
      copyable: true,
    },
    {
      title: '业务键',
      dataIndex: 'businessKey',
      width: 200,
      copyable: true,
    },
    {
      title: '业务类型',
      dataIndex: 'contextType',
      hideInSearch: false,
      width: 120,
      valueEnum: {
        order: { text: '订单' },
        purchase: { text: '采购' },
        leave: { text: '请假' },
        expense: { text: '报销' },
      },
    },
    {
      title: '当前步骤',
      dataIndex: 'currentStep',
      hideInSearch: true,
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInSearch: false,
      width: 100,
      valueEnum: {
        R: { text: '运行中', status: 'Processing' },
        C: { text: '已完成', status: 'Success' },
        A: { text: '已取消', status: 'Error' },
        T: { text: '已超时', status: 'Warning' },
      },
      render: (_, record) => (
        <Tag color={statusColorMap[record.status || 'R']}>
          {statusTextMap[record.status || 'R']}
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
      title: '发起人',
      dataIndex: 'createdBy',
      hideInSearch: false,
      width: 120,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      hideInSearch: true,
      width: 180,
    },
    {
      title: '结束时间',
      dataIndex: 'endTime',
      valueType: 'dateTime',
      hideInSearch: true,
      width: 180,
    },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 200,
      render: (_, record) => (
        <Space>
          <a
            key="detail"
            onClick={() => {
              history.push(`/workflow/instance/detail?id=${record.instanceId}`);
            }}
          >
            <EyeOutlined /> 详情
          </a>
          {record.status === 'R' && (
            <a
              key="cancel"
              onClick={() => {
                confirm({
                  title: '确认取消流程？',
                  icon: <ExclamationCircleOutlined />,
                  content: `即将取消流程【${record.businessKey}】，此操作不可恢复`,
                  okText: '确认',
                  cancelText: '取消',
                  onOk: async () => {
                    await handleCancel(record.instanceId!);
                  },
                });
              }}
            >
              <StopOutlined /> 取消
            </a>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Card bordered={false}>
      <ProTable<API.Workflow.Instance, API.Workflow.InstanceListParams>
        headerTitle="流程实例列表"
        actionRef={actionRef}
        rowKey="instanceId"
        columns={columns}
        request={(params) => {
          return getInstanceList({
            ...params,
            page: params.current,
            size: params.pageSize,
          } as API.Workflow.InstanceListParams);
        }}
        pagination={{
          defaultPageSize: 10,
          showSizeChanger: true,
        }}
        search={{
          labelWidth: 'auto',
        }}
      />
    </Card>
  );
};

export default InstanceList;

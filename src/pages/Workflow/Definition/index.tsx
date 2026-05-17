import React, { useState, useRef } from 'react';
import { useIntl, FormattedMessage } from '@umijs/max';
import { Card, Space, Switch, Tag, Modal, message } from 'antd';
import { 
  ActionType, 
  FooterToolbar, 
  PageContainer, 
  ProColumns, 
  ProTable 
} from '@ant-design/pro-components';
import { 
  PlusOutlined, 
  DeleteOutlined, 
  ExclamationCircleOutlined,
  EditOutlined 
} from '@ant-design/icons';
import { 
  getDefinitionList, 
  removeDefinition,
  getDefinitionById,
  updateDefinition,
} from '@/services/workflow/definition';
import UpdateForm from './edit';

const { confirm } = Modal;

/**
 * 添加节点
 */
const handleAdd = async (fields: API.Workflow.Definition) => {
  const hide = message.loading('正在添加');
  try {
    hide();
    message.success('添加成功');
    return true;
  } catch (error) {
    hide();
    message.error('添加失败请重试！');
    return false;
  }
};

/**
 * 更新节点
 */
const handleUpdate = async (fields: API.Workflow.Definition) => {
  const hide = message.loading('正在配置');
  try {
    hide();
    message.success('配置成功');
    return true;
  } catch (error) {
    hide();
    message.error('配置失败请重试！');
    return false;
  }
};

/**
 * 删除节点
 */
const handleRemove = async (selectedRows: API.Workflow.Definition[]) => {
  const hide = message.loading('正在删除');
  if (!selectedRows) return true;
  try {
    hide();
    message.success('删除成功，即将刷新');
    return true;
  } catch (error) {
    hide();
    message.error('删除失败，请重试');
    return false;
  }
};

const handleRemoveOne = async (selectedRow: API.Workflow.Definition) => {
  const hide = message.loading('正在删除');
  if (!selectedRow) return true;
  try {
    await removeDefinition(selectedRow.definitionId!);
    hide();
    message.success('删除成功，即将刷新');
    return true;
  } catch (error) {
    hide();
    message.error('删除失败，请重试');
    return false;
  }
};

/**
 * 切换流程定义状态
 */
const handleStatusChange = async (record: API.Workflow.Definition, status: boolean) => {
  const hide = message.loading('正在更新状态');
  try {
    await updateDefinition({
      ...record,
      status: status ? 'E' : 'S',
    });
    hide();
    message.success('状态更新成功');
    return true;
  } catch (error) {
    hide();
    message.error('状态更新失败');
    return false;
  }
};

const DefinitionList: React.FC = () => {
  const [createModalVisible, setCreateModalVisible] = useState<boolean>(false);
  const [updateModalVisible, setUpdateModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<API.Workflow.Definition>();
  const [selectedRows, setSelectedRows] = useState<API.Workflow.Definition[]>([]);
  const actionRef = useRef<ActionType>();
  const intl = useIntl();

  const columns: ProColumns<API.Workflow.Definition>[] = [
    {
      title: '定义ID',
      dataIndex: 'definitionId',
      hideInSearch: true,
      hideInTable: true,
    },
    {
      title: '流程键',
      dataIndex: 'definitionKey',
      copyable: true,
      width: 180,
    },
    {
      title: '流程名称',
      dataIndex: 'name',
      width: 200,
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
      title: '版本',
      dataIndex: 'version',
      hideInSearch: true,
      width: 80,
      render: (_, record) => `v${record.version || 1}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInSearch: false,
      width: 100,
      render: (_, record) => (
        <Switch
          checked={record.status === 'E'}
          onChange={(checked) => {
            handleStatusChange(record, checked);
            actionRef.current?.reload();
          }}
          checkedChildren="启用"
          unCheckedChildren="停用"
        />
      ),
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
      width: 200,
      render: (_, record) => (
        <Space>
          <a
            key="edit"
            onClick={() => {
              setCurrentRow(record);
              setUpdateModalVisible(true);
            }}
          >
            <EditOutlined /> 编辑
          </a>
          <a
            key="delete"
            onClick={() => {
              confirm({
                title: '确认删除？',
                icon: <ExclamationCircleOutlined />,
                content: `即将删除流程定义【${record.name}】，此操作不可恢复`,
                okText: '确认',
                cancelText: '取消',
                onOk: async () => {
                  await handleRemoveOne(record);
                  actionRef.current?.reload();
                },
              });
            }}
          >
            <DeleteOutlined /> 删除
          </a>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <Card bordered={false}>
        <ProTable<API.Workflow.Definition, API.Workflow.DefinitionListParams>
          headerTitle="流程定义列表"
          actionRef={actionRef}
          rowKey="definitionId"
          columns={columns}
          request={(params) => {
            return getDefinitionList({
              ...params,
              page: params.current,
              size: params.pageSize,
            } as API.Workflow.DefinitionListParams);
          }}
          pagination={{
            defaultPageSize: 10,
            showSizeChanger: true,
          }}
          rowSelection={{
            onChange: (_, rows) => setSelectedRows(rows),
          }}
          toolBarRender={() => [
            <a
              key="add"
              onClick={() => {
                setCreateModalVisible(true);
              }}
            >
              <PlusOutlined /> 新建
            </a>,
          ]}
        />
      </Card>
      
      {selectedRows?.length > 0 && (
        <FooterToolbar
          extra={
            <div>
              已选择{' '}
              <a style={{ fontWeight: 600 }}>{selectedRows.length}</a> 项
            </div>
          }
        >
          <a
            onClick={async () => {
              confirm({
                title: '确认批量删除？',
                icon: <ExclamationCircleOutlined />,
                content: `即将删除 ${selectedRows.length} 条流程定义，此操作不可恢复`,
                okText: '确认',
                cancelText: '取消',
                onOk: async () => {
                  await handleRemove(selectedRows);
                  setSelectedRows([]);
                  actionRef.current?.reload();
                },
              });
            }}
          >
            <DeleteOutlined /> 批量删除
          </a>
        </FooterToolbar>
      )}
      
      <UpdateForm
        onSubmit={async (value) => {
          const success = await handleAdd(value as API.Workflow.Definition);
          if (success) {
            setCreateModalVisible(false);
            setCurrentRow(undefined);
            actionRef.current?.reload();
          }
        }}
        onCancel={() => {
          setCreateModalVisible(false);
          setCurrentRow(undefined);
        }}
        visible={createModalVisible}
        values={currentRow || {}}
      />
      
      <UpdateForm
        onSubmit={async (value) => {
          const success = await handleUpdate(value as API.Workflow.Definition);
          if (success) {
            setUpdateModalVisible(false);
            setCurrentRow(undefined);
            actionRef.current?.reload();
          }
        }}
        onCancel={() => {
          setUpdateModalVisible(false);
          setCurrentRow(undefined);
        }}
        visible={updateModalVisible}
        values={currentRow || {}}
      />
    </PageContainer>
  );
};

export default DefinitionList;

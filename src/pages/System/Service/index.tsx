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
  getServiceList, 
  removeService,
  updateService,
} from '@/services/system/service';
import UpdateForm from './edit';

const { confirm } = Modal;

const ServiceList: React.FC = () => {
  const [createModalVisible, setCreateModalVisible] = useState<boolean>(false);
  const [updateModalVisible, setUpdateModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<API.System.Service>();
  const [selectedRows, setSelectedRows] = useState<API.System.Service[]>([]);
  const actionRef = useRef<ActionType>();
  const intl = useIntl();

  /**
   * 添加节点
   */
  const handleAdd = async (fields: API.System.Service) => {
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
  const handleUpdate = async (fields: API.System.Service) => {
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
  const handleRemove = async (selectedRows: API.System.Service[]) => {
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

  const handleRemoveOne = async (selectedRow: API.System.Service) => {
    const hide = message.loading('正在删除');
    if (!selectedRow) return true;
    try {
      await removeService(selectedRow.serviceId!);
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
   * 切换服务状态
   */
  const handleStatusChange = async (record: API.System.Service, status: boolean) => {
    const hide = message.loading('正在更新状态');
    try {
      await updateService({
        ...record,
        status: status ? '0' : '1',
      });
      hide();
      message.success('状态更新成功');
      actionRef.current?.reload();
      return true;
    } catch (error) {
      hide();
      message.error('状态更新失败');
      return false;
    }
  };

  const columns: ProColumns<API.System.Service>[] = [
    {
      title: '服务ID',
      dataIndex: 'serviceId',
      hideInSearch: true,
      hideInTable: true,
    },
    {
      title: '服务名称',
      dataIndex: 'serviceName',
      copyable: true,
      width: 180,
    },
    {
      title: '服务编码',
      dataIndex: 'serviceCode',
      copyable: true,
      width: 180,
    },
    {
      title: '服务提供商',
      dataIndex: 'provider',
      hideInSearch: false,
      width: 120,
      valueEnum: {
        '阿里云': { text: '阿里云' },
        '腾讯云': { text: '腾讯云' },
        '百度AI': { text: '百度AI' },
        '华为云': { text: '华为云' },
        'AWS': { text: 'AWS' },
      },
    },
    {
      title: '服务端点',
      dataIndex: 'endpoint',
      hideInSearch: true,
      width: 250,
      ellipsis: true,
      copyable: true,
    },
    {
      title: '价格（元）',
      dataIndex: 'price',
      hideInSearch: true,
      width: 100,
      render: (_, record) => {
        return record.price !== undefined ? `¥${record.price.toFixed(2)}` : '-';
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInSearch: false,
      width: 100,
      render: (_, record) => (
        <Switch
          checked={record.status === '0'}
          onChange={(checked) => handleStatusChange(record, checked)}
          checkedChildren="正常"
          unCheckedChildren="停用"
        />
      ),
    },
    {
      title: '排序',
      dataIndex: 'sortOrder',
      hideInSearch: true,
      width: 80,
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
                content: `即将删除服务【${record.serviceName}】，此操作不可恢复`,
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
        <ProTable<API.System.Service, API.System.ServiceListParams>
          headerTitle="服务目录列表"
          actionRef={actionRef}
          rowKey="serviceId"
          columns={columns}
          request={(params) => {
            return getServiceList({
              ...params,
              page: params.current,
              size: params.pageSize,
            } as API.System.ServiceListParams);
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
                content: `即将删除 ${selectedRows.length} 条服务，此操作不可恢复`,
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
          const success = await handleAdd(value as API.System.Service);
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
          const success = await handleUpdate(value as API.System.Service);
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

export default ServiceList;

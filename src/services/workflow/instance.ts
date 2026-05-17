import { request } from '@umijs/max';

// 查询流程实例列表
export async function getInstanceList(params?: API.Workflow.InstanceListParams) {
  return request<API.Workflow.InstancePageResult>('/api/wf/instances', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    params,
  });
}

// 查询流程实例详细
export function getInstance(instanceId: number) {
  return request<API.Workflow.InstanceInfoResult>(`/api/wf/instances/${instanceId}`, {
    method: 'GET',
  });
}

// 查询流程实例历史
export function getInstanceHistory(instanceId: number) {
  return request<API.Workflow.HistoryListResult>(`/api/wf/instances/${instanceId}/history`, {
    method: 'GET',
  });
}

// 查询流程实例当前任务
export function getInstanceTasks(instanceId: number) {
  return request<API.Workflow.TaskInfoResult>(`/api/wf/instances/${instanceId}/tasks`, {
    method: 'GET',
  });
}

// 启动流程实例
export async function startInstance(params: API.Workflow.InstanceStart) {
  return request<API.Workflow.InstanceInfoResult>('/api/wf/instances', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    data: params,
  });
}

// 取消流程实例
export async function cancelInstance(instanceId: number) {
  return request<API.Result>(`/api/wf/instances/${instanceId}/cancel`, {
    method: 'POST',
  });
}

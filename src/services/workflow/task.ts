import { request } from '@umijs/max';

// 查询我的待办任务列表
export async function getMyTaskList(params?: API.Workflow.TaskListParams) {
  return request<API.Workflow.TaskPageResult>('/api/wf/tasks', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    params,
  });
}

// 查询所有任务列表（管理员）
export async function getAllTaskList(params?: API.Workflow.TaskListParams) {
  return request<API.Workflow.TaskPageResult>('/api/wf/tasks/all', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    params,
  });
}

// 查询角色待办任务列表
export async function getTaskListByRole(role: string, params?: API.Workflow.TaskListParams) {
  return request<API.Workflow.TaskPageResult>(`/api/wf/tasks/role/${role}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    params,
  });
}

// 查询任务详细
export function getTask(taskId: number) {
  return request<API.Workflow.TaskInfoResult>(`/api/wf/tasks/${taskId}`, {
    method: 'GET',
  });
}

// 同意任务
export async function agreeTask(taskId: number, params?: { comment?: string; variables?: Record<string, any> }) {
  return request<API.Result>(`/api/wf/tasks/${taskId}/agree`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    data: params || {},
  });
}

// 拒绝任务
export async function rejectTask(taskId: number, params?: { comment?: string }) {
  return request<API.Result>(`/api/wf/tasks/${taskId}/reject`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    data: params || {},
  });
}

// 转交任务
export async function transferTask(taskId: number, newAssignee: string) {
  return request<API.Result>(`/api/wf/tasks/${taskId}/transfer`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    data: { newAssignee },
  });
}

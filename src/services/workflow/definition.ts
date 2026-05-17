import { request } from '@umijs/max';

// 查询流程定义列表
export async function getDefinitionList(params?: API.Workflow.DefinitionListParams) {
  return request<API.Workflow.DefinitionPageResult>('/api/wf/definitions', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    params,
  });
}

// 查询流程定义详细（按ID）
export function getDefinitionById(definitionId: number) {
  return request<API.Workflow.DefinitionInfoResult>(`/api/wf/definitions/${definitionId}`, {
    method: 'GET',
  });
}

// 查询流程定义详细（按Key）
export function getDefinitionByKey(definitionKey: string) {
  return request<API.Workflow.DefinitionInfoResult>(`/api/wf/definitions/key/${definitionKey}`, {
    method: 'GET',
  });
}

// 新增流程定义
export async function addDefinition(params: API.Workflow.Definition) {
  return request<API.Result>('/api/wf/definitions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    data: params,
  });
}

// 修改流程定义
export async function updateDefinition(params: API.Workflow.Definition) {
  return request<API.Result>(`/api/wf/definitions/${params.definitionId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    data: params,
  });
}

// 删除流程定义
export async function removeDefinition(definitionId: number) {
  return request<API.Result>(`/api/wf/definitions/${definitionId}`, {
    method: 'DELETE',
  });
}

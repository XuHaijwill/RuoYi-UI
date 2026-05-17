import { request } from '@umijs/max';

// 查询服务目录列表
export async function getServiceList(params?: API.System.ServiceListParams) {
  return request<API.System.ServicePageResult>('/api/services', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    params,
  });
}

// 查询服务详细
export function getService(serviceId: number) {
  return request<API.System.ServiceInfoResult>(`/api/services/${serviceId}`, {
    method: 'GET',
  });
}

// 按编码查询服务
export function getServiceByCode(serviceCode: string) {
  return request<API.System.ServiceInfoResult>(`/api/services/code/${serviceCode}`, {
    method: 'GET',
  });
}

// 新增服务
export async function addService(params: API.System.Service) {
  return request<API.Result>('/api/services', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    data: params,
  });
}

// 修改服务
export async function updateService(params: API.System.Service) {
  return request<API.Result>(`/api/services/${params.serviceId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    data: params,
  });
}

// 删除服务
export async function removeService(serviceId: number) {
  return request<API.Result>(`/api/services/${serviceId}`, {
    method: 'DELETE',
  });
}

// 批量删除
export async function removeServices(ids: number[]) {
  return request<API.Result>('/api/services', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
    data: { ids },
  });
}

declare namespace API.System {

  export interface Service {
    serviceId?: number;
    serviceName: string;
    serviceCode: string;
    categoryId?: number;
    description?: string;
    provider?: string;
    endpoint?: string;
    status?: string;
    price?: number;
    sla?: string;
    icon?: string;
    sortOrder?: number;
    remark?: string;
    createBy?: string;
    createTime?: Date;
    updateBy?: string;
    updateTime?: Date;
  }

  export interface ServiceListParams {
    serviceId?: string;
    serviceName?: string;
    serviceCode?: string;
    categoryId?: string;
    provider?: string;
    status?: string;
    pageSize?: number;
    page?: number;
  }

  export interface ServiceInfoResult { 
    code: number;
    msg: string;
    data: Service;
  } 

  export interface ServicePageResult { 
    code: number;
    msg: string;
    data: {
      content: Array<Service>;
      totalElements: number;
      totalPages: number;
      size: number;
      number: number;
    };
  }

}

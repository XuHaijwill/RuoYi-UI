/* Workflow Type Definitions */

declare namespace API.Workflow {
  // ================================================================
  // 流程定义 (Workflow Definition)
  // ================================================================
  
  interface Definition {
    definitionId?: number;
    definitionKey: string;
    name: string;
    description?: string;
    version?: number;
    status?: 'D' | 'E' | 'S'; // D=草稿, E=已启用, S=已禁用
    contextType?: string;
    steps?: Record<string, any>;
    variablesSchema?: Record<string, any>;
    timeouts?: Record<string, any>;
    createBy?: string;
    createTime?: string;
    updateBy?: string;
    updateTime?: string;
  }

  interface DefinitionListParams {
    status?: string;
    contextType?: string;
    page?: number;
    size?: number;
  }

  interface DefinitionPageResult {
    code: number;
    msg: string;
    data: PageResult<Definition>;
  }

  interface DefinitionInfoResult {
    code: number;
    msg: string;
    data: Definition;
  }

  // ================================================================
  // 流程实例 (Workflow Instance)
  // ================================================================

  interface Instance {
    instanceId?: number;
    definitionKey: string;
    businessKey: string;
    contextType?: string;
    currentStep?: string;
    status?: 'R' | 'C' | 'A' | 'T'; // R=运行中, C=已完成, A=已取消, T=超时
    priority?: number;
    variables?: Record<string, any>;
    createdBy?: string;
    createTime?: string;
    endTime?: string;
    expireTime?: string;
  }

  interface InstanceListParams {
    definitionKey?: string;
    status?: string;
    createdBy?: string;
    page?: number;
    size?: number;
  }

  interface InstanceStart {
    definitionKey: string;
    businessKey: string;
    variables?: Record<string, any>;
  }

  interface InstancePageResult {
    code: number;
    msg: string;
    data: PageResult<Instance>;
  }

  interface InstanceInfoResult {
    code: number;
    msg: string;
    data: Instance;
  }

  // ================================================================
  // 流程历史 (Workflow History)
  // ================================================================

  interface History {
    historyId?: number;
    instanceId: number;
    stepId: string;
    stepName?: string;
    action?: 'submit' | 'approve' | 'reject' | 'timeout' | 'auto';
    operator?: string;
    operateTime?: string;
    remark?: string;
    durationMs?: number;
    variables?: Record<string, any>;
  }

  interface HistoryListResult {
    code: number;
    msg: string;
    data: History[];
  }

  // ================================================================
  // 待办任务 (Workflow Task)
  // ================================================================

  interface Task {
    taskId?: number;
    instanceId: number;
    stepId: string;
    taskName?: string;
    assignee?: string;
    assigneeRole?: string;
    status?: 'P' | 'D' | 'C' | 'E'; // P=待办, D=已完成, C=已取消, E=已超时
    priority?: number;
    dueTime?: string;
    completeTime?: string;
    action?: 'agree' | 'reject' | 'transfer';
    comment?: string;
    notificationSent?: boolean;
    createTime?: string;
  }

  interface TaskListParams {
    status?: string;
    assignee?: string;
    page?: number;
    size?: number;
  }

  interface TaskPageResult {
    code: number;
    msg: string;
    data: PageResult<Task>;
  }

  interface TaskInfoResult {
    code: number;
    msg: string;
    data: Task;
  }

  // ================================================================
  // 通用分页结果 (Common Page Result)
  // ================================================================

  interface PageResult<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
  }
}

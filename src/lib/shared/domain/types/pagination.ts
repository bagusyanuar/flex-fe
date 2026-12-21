export interface PaginationMeta {
	page: number;
	perPage: number;
	totalData: number;
	totalPages: number;
}

export interface ListParams<TSortField extends string = string> {
	search?: string;
	sortBy?: TSortField;
	sortOrder?: 'asc' | 'desc';
	page?: number;
	perPage?: number;
}

export interface PaginatedResult<T> {
	items: T[];
	meta: PaginationMeta;
}

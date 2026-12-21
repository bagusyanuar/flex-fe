export interface PageBreadcrumbItem {
	label: string;
	href?: string;
}

/**
 * Current page title and optional breadcrumbs rendered in the app navbar.
 */
export class PageTitleStore {
	#title = $state<string>('');
	#breadcrumbs = $state<PageBreadcrumbItem[]>([]);

	get title(): string {
		return this.#title;
	}

	get breadcrumbs(): PageBreadcrumbItem[] {
		return this.#breadcrumbs;
	}

	set(title: string, breadcrumbs: PageBreadcrumbItem[] = []): void {
		this.#title = title;
		this.#breadcrumbs = breadcrumbs;
	}
}

export const pageTitleStore = new PageTitleStore();

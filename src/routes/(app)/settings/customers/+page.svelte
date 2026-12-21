<script lang="ts">
	import CustomerPage from '$features/customer/presentation/components/CustomerPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Customer B2B', [
		{ label: 'Pengaturan', href: '/settings' },
		{ label: 'Customer B2B' }
	]);
</script>

<CustomerPage />

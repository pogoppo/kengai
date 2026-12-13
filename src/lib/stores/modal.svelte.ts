import { type Snippet } from 'svelte';

class ModalState {
	isOpen = $state(false);
	content = $state<Snippet | undefined>(undefined);
	label = $state<string | undefined>(undefined);

	open(snippet: Snippet, label?: string) {
		this.content = snippet;
		this.label = label;
		this.isOpen = true;
	}

	close() {
		this.isOpen = false;
		this.content = undefined;
		this.label = undefined;
	}
}

export const modalState = new ModalState();

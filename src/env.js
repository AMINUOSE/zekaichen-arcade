import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	API_URL: {
		description: 'The address of the Battleship API, with no trailing slash',
		schema: (value) => {
			if (!value) throw new Error('API_URL must be set to the address of the Battleship API');
			return value.replace(/\/$/, '');
		}
	}
});

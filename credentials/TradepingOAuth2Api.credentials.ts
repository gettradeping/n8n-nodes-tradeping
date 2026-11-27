import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class TradepingOAuth2Api implements ICredentialType {
	name = 'tradepingOAuth2Api';
	displayName = 'Tradeping OAuth2 API';
	documentationUrl = 'https://github.com/gettradeping/n8n-nodes-tradeping#authentication';
	icon = { light: 'file:tradeping.svg', dark: 'file:tradeping.svg' } as const;
	extends = ['oAuth2Api'];
	properties: INodeProperties[] = [
		{
			displayName: 'Use Dynamic Client Registration',
			name: 'useDynamicClientRegistration',
			type: 'hidden',
			default: true,
		},
		{
			displayName: 'Server URL',
			name: 'serverUrl',
			type: 'hidden',
			default: 'https://gettradeping.com/v1',
		},
		{
			displayName: 'Resource URL',
			name: 'resourceUrl',
			type: 'hidden',
			default: 'https://gettradeping.com/v1',
		},
	];
}

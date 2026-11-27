import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeProperties,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { executeOperations, type Operation, type ResourceRoute } from './transport';
import operations from './operations.json';
import routes from './routes.json';

const leadId = (operation: string): INodeProperties => ({
	displayName: 'Lead ID',
	name: `${operation}__leadId`,
	type: 'string',
	default: '',
	required: true,
	placeholder: 'e.g. 3f2b8c1e-5d4a-4b6f-9c2d-7a1e0b9f4c3d',
	description: 'The lead ID from Lead → Get Many or Lead → Find New',
	displayOptions: {
		show: {
			resource: ['lead'],
			operation: [operation],
		},
	},
});

const list = (resource: string, operation: string): INodeProperties[] => [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: {
			show: {
				resource: [resource],
				operation: [operation],
			},
		},
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		default: 50,
		description: 'Max number of results to return',
		typeOptions: {
			minValue: 1,
			numberPrecision: 0,
		},
		displayOptions: {
			show: {
				resource: [resource],
				operation: [operation],
				returnAll: [false],
			},
		},
	},
];

export class Tradeping implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Tradeping',
		name: 'tradeping',
		icon: {
			light: 'file:tradeping.svg',
			dark: 'file:tradeping.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Lead generation for roofing, HVAC, real estate and mortgage: B2B leads with a verified email and drafted cold email outreach',
		defaults: {
			name: 'Tradeping',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'tradepingOAuth2Api',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
					},
					{
						name: 'Block List',
						value: 'suppression',
					},
					{
						name: 'Lead',
						value: 'lead',
					},
				],
				default: 'lead',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get',
						value: 'get_account',
						description:
							'Read your plan and limits, usage so far, targeting, mailbox status and the latest lead run',
						action: 'Get your account in tradeping',
					},
				],
				default: 'get_account',
				displayOptions: {
					show: {
						resource: ['account'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Find New',
						value: 'find_leads',
						description:
							"Run today's lead research for your trade and regions. Each verified lead counts toward your plan's allowance.",
						action: 'Find new leads in tradeping',
					},
					{
						name: 'Get',
						value: 'get_lead',
						description: 'Read one lead with its signal, contact, drafts, status and sequence step',
						action: 'Get a lead in tradeping',
					},
					{
						name: 'Get Many',
						value: 'list_leads',
						description:
							'List the leads in your feed, newest first, with verified emails and drafts',
						action: 'Get many leads in tradeping',
					},
					{
						name: 'Rewrite With AI',
						value: 'rewrite_lead',
						description:
							"Rewrite the lead's three-step sequence with AI. Uses one AI rewrite from your plan.",
						action: 'Rewrite a lead with AI in tradeping',
					},
					{
						name: 'Send Next Message',
						value: 'send_lead',
						description:
							'Send the next step as a real email from your connected mailbox, within your daily send cap',
						action: 'Send the next message to a lead in tradeping',
					},
					{
						name: 'Update',
						value: 'update_lead',
						description: "Edit a lead's drafts or set its status",
						action: 'Update a lead in tradeping',
					},
				],
				default: 'find_leads',
				displayOptions: {
					show: {
						resource: ['lead'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Add',
						value: 'add_suppression',
						description: 'Add email addresses that must never be emailed from your account',
						action: 'Add addresses to the block list in tradeping',
					},
					{
						name: 'Get Many',
						value: 'list_suppressions',
						description: 'List unsubscribed and blocked addresses',
						action: 'Get many blocked addresses in tradeping',
					},
				],
				default: 'list_suppressions',
				displayOptions: {
					show: {
						resource: ['suppression'],
					},
				},
			},
			...list('lead', 'list_leads'),
			{
				displayName: 'Options',
				name: 'options_list_leads',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['lead'],
						operation: ['list_leads'],
					},
				},
				options: [
					{
						displayName: 'Status',
						name: 'status',
						type: 'options',
						default: 'new',
						description: 'Only leads with this status',
						options: [
							{ name: 'Approved', value: 'approved' },
							{ name: 'New', value: 'new' },
							{ name: 'Replied', value: 'replied' },
							{ name: 'Sent', value: 'sent' },
							{ name: 'Skipped', value: 'skipped' },
						],
					},
				],
			},
			leadId('get_lead'),
			leadId('update_lead'),
			{
				displayName: 'Update Fields',
				name: 'options_update_lead',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['lead'],
						operation: ['update_lead'],
					},
				},
				options: [
					{
						displayName: 'Drafts',
						name: 'drafts',
						type: 'json',
						default: '{\n  "first": { "subject": "", "body": "" }\n}',
						description:
							'Replace any of the three steps: first, follow1, follow2. Each has a subject and a body.',
					},
					{
						displayName: 'Mark Sent Manually',
						name: 'mark_sent_manually',
						type: 'boolean',
						default: false,
						description: 'Whether to record that you sent the next step yourself outside Tradeping',
					},
					{
						displayName: 'Status',
						name: 'status',
						type: 'options',
						default: 'approved',
						description: 'New status for the lead',
						options: [
							{ name: 'Approved', value: 'approved' },
							{ name: 'New', value: 'new' },
							{ name: 'Replied', value: 'replied' },
							{ name: 'Skipped', value: 'skipped' },
						],
					},
				],
			},
			leadId('rewrite_lead'),
			leadId('send_lead'),
			{
				displayName: 'Confirm Send',
				name: 'send_lead__confirmSend',
				type: 'boolean',
				default: false,
				required: true,
				description:
					'Whether to send now. Must be on: the email goes out from your mailbox as soon as this step runs, with no further confirmation.',
				displayOptions: {
					show: {
						resource: ['lead'],
						operation: ['send_lead'],
					},
				},
			},
			...list('suppression', 'list_suppressions'),
			{
				displayName: 'Emails',
				name: 'add_suppression__emails',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'e.g. name@example.com, other@example.com',
				description: 'One or more email addresses, separated by commas or spaces',
				displayOptions: {
					show: {
						resource: ['suppression'],
						operation: ['add_suppression'],
					},
				},
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		return executeOperations(
			this,
			'https://gettradeping.com',
			'tradepingOAuth2Api',
			operations as unknown as Operation[],
			routes as Record<string, ResourceRoute>,
		);
	}
}

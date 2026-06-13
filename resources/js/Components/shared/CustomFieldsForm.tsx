import { Label } from '@/Components/ui/label';
import { Input } from '@/Components/ui/input';
import { Switch } from '@/Components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Checkbox } from '@/Components/ui/checkbox';

interface CustomFieldDefinition {
    id: string;
    name: string;
    label: string;
    field_type: string;
    options: string[] | null;
    default_value: string | null;
    is_required: boolean;
}

interface CustomFieldsFormProps {
    fields: CustomFieldDefinition[];
    data: any;
    setData: (key: string, value: any) => void;
    errors: any;
}

export default function CustomFieldsForm({ fields, data, setData, errors }: CustomFieldsFormProps) {
    if (!fields || fields.length === 0) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fields.map((field) => {
                const error = errors[field.name];
                
                return (
                    <div key={field.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor={field.name} className="text-zinc-700 dark:text-zinc-300">
                                {field.label} {field.is_required && <span className="text-red-500">*</span>}
                            </Label>
                        </div>

                        {field.field_type === 'text' && (
                            <Input
                                id={field.name}
                                value={data[field.name] || ''}
                                onChange={(e) => setData(field.name, e.target.value)}
                                className="w-full"
                            />
                        )}

                        {field.field_type === 'textarea' && (
                            <textarea
                                id={field.name}
                                value={data[field.name] || ''}
                                onChange={(e) => setData(field.name, e.target.value)}
                                className="w-full min-h-[80px] rounded-md border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 text-zinc-900 dark:text-zinc-100"
                            />
                        )}

                        {field.field_type === 'number' && (
                            <Input
                                id={field.name}
                                type="number"
                                value={data[field.name] || ''}
                                onChange={(e) => setData(field.name, e.target.value === '' ? '' : Number(e.target.value))}
                                className="w-full"
                            />
                        )}

                        {field.field_type === 'currency' && (
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-zinc-500 text-sm">$</span>
                                <Input
                                    id={field.name}
                                    type="number"
                                    value={data[field.name] || ''}
                                    onChange={(e) => setData(field.name, e.target.value === '' ? '' : Number(e.target.value))}
                                    className="w-full pl-7"
                                />
                            </div>
                        )}

                        {field.field_type === 'url' && (
                            <Input
                                id={field.name}
                                type="url"
                                value={data[field.name] || ''}
                                onChange={(e) => setData(field.name, e.target.value)}
                                className="w-full"
                            />
                        )}

                        {field.field_type === 'date' && (
                            <Input
                                id={field.name}
                                type="date"
                                value={data[field.name] || ''}
                                onChange={(e) => setData(field.name, e.target.value)}
                                className="w-full"
                            />
                        )}

                        {field.field_type === 'boolean' && (
                            <div className="flex items-center space-x-2 pt-1">
                                <Switch
                                    id={field.name}
                                    checked={!!data[field.name]}
                                    onCheckedChange={(checked) => setData(field.name, checked)}
                                />
                                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                                    {data[field.name] ? 'Yes' : 'No'}
                                </span>
                            </div>
                        )}

                        {field.field_type === 'dropdown' && field.options && (
                            <Select
                                value={data[field.name] || ''}
                                onValueChange={(val) => setData(field.name, val)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select option..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {field.options.map((opt) => {
                                        const val = typeof opt === 'string' ? opt : (opt as any).value || '';
                                        const label = typeof opt === 'string' ? opt : (opt as any).label || val;
                                        return (
                                            <SelectItem key={val} value={val}>
                                                {label}
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                        )}

                        {field.field_type === 'multi_select' && field.options && (
                            <div className="flex flex-wrap gap-4 pt-1">
                                {field.options.map((opt) => {
                                    const val = typeof opt === 'string' ? opt : (opt as any).value || '';
                                    const label = typeof opt === 'string' ? opt : (opt as any).label || val;
                                    const currentValues = Array.isArray(data[field.name]) ? data[field.name] : [];
                                    const isChecked = currentValues.includes(val);

                                    return (
                                        <div key={val} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={`${field.name}-${val}`}
                                                checked={isChecked}
                                                onCheckedChange={(checked) => {
                                                    if (checked) {
                                                        setData(field.name, [...currentValues, val]);
                                                    } else {
                                                        setData(field.name, currentValues.filter((v: any) => v !== val));
                                                    }
                                                }}
                                            />
                                            <label
                                                htmlFor={`${field.name}-${val}`}
                                                className="text-sm text-zinc-600 dark:text-zinc-400 cursor-pointer"
                                            >
                                                {label}
                                            </label>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {error && <p className="text-xs text-red-500">{error}</p>}
                    </div>
                );
            })}
        </div>
    );
}

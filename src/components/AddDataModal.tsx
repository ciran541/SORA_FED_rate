import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { RateDataPoint } from '@/data/interestRatesData';
import { toast } from 'sonner';

interface AddDataModalProps {
  onAddData: (data: RateDataPoint) => void;
  existingMonths: string[];
}

const months = [
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 30 }, (_, i) => currentYear - 10 + i);

export function AddDataModal({ onAddData, existingMonths }: AddDataModalProps) {
  const [open, setOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [sora, setSora] = useState('');
  const [compound1m, setCompound1m] = useState('');
  const [compound3m, setCompound3m] = useState('');
  const [fedFund, setFedFund] = useState('');

  const resetForm = () => {
    setSelectedMonth('');
    setSelectedYear(currentYear.toString());
    setSora('');
    setCompound1m('');
    setCompound3m('');
    setFedFund('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const monthStr = `${selectedMonth}/1/${selectedYear}`;
    
    if (existingMonths.includes(monthStr)) {
      toast.error('Data for this month already exists');
      return;
    }

    if (!selectedMonth || !sora || !compound1m || !compound3m || !fedFund) {
      toast.error('Please fill in all fields');
      return;
    }

    const newData: RateDataPoint = {
      month: monthStr,
      SORA: parseFloat(sora),
      'Compound SORA 1M': parseFloat(compound1m),
      'Compound SORA 3M': parseFloat(compound3m),
      'Fed Fund': parseFloat(fedFund),
    };

    onAddData(newData);
    toast.success('Data added successfully');
    resetForm();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Monthly Data
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add New Monthly Data</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="month">Month</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue placeholder="Select month" />
                </SelectTrigger>
                <SelectContent>
                  {months.map(m => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {years.map(y => (
                    <SelectItem key={y} value={y.toString()}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sora" className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-full bg-chart-sora" />
              SORA (%)
            </Label>
            <Input
              id="sora"
              type="number"
              step="0.0001"
              placeholder="e.g., 2.45"
              value={sora}
              onChange={(e) => setSora(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="compound1m" className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-full bg-chart-compound-1m" />
              Compound SORA 1M (%)
            </Label>
            <Input
              id="compound1m"
              type="number"
              step="0.0001"
              placeholder="e.g., 2.38"
              value={compound1m}
              onChange={(e) => setCompound1m(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="compound3m" className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-full bg-chart-compound-3m" />
              Compound SORA 3M (%)
            </Label>
            <Input
              id="compound3m"
              type="number"
              step="0.0001"
              placeholder="e.g., 2.52"
              value={compound3m}
              onChange={(e) => setCompound3m(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fedFund" className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-full bg-chart-fed-fund" />
              Fed Fund (%)
            </Label>
            <Input
              id="fedFund"
              type="number"
              step="0.01"
              placeholder="e.g., 4.33"
              value={fedFund}
              onChange={(e) => setFedFund(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Add Data
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

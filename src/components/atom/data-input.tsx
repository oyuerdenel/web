import Input from "./input-transaction";


type DataInputProps = React.ComponentProps<typeof Input>;

export default function DataInput({ value, label, ...props }: DataInputProps) {
  return (
    <Input
      disabled
      variant="flat"
      value={value}
      label={label}
      {...props}
    />
  );
}
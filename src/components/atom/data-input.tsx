import Input from "./input";

type DataInputProps = React.ComponentProps<typeof Input>;

export default function DataInput({ value, label, ...props }: DataInputProps) {
  return (
    <Input
      readOnly
      disabled
      variant="flat"
      value={value}
      label={label}
      {...props}
    />
  );
}
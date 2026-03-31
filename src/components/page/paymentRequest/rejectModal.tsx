"use client";

import { Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Textarea } from "@heroui/react";
import { HiOutlineXMark } from "react-icons/hi2";
import { ImCancelCircle } from "react-icons/im";


interface RejectModalProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
}
export default function RejectModal({ isOpen, onOpenChange }: RejectModalProps) {
    return (
        <>
            <Modal
                isOpen={isOpen}
                isDismissable={false}
                onOpenChange={onOpenChange}
                scrollBehavior="inside"
                backdrop="blur"
                size="xl"
                placement="center"
                hideCloseButton
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader>Татгалзах</ModalHeader>
                            <ModalBody className="flex flex-col items-center text-center gap-4">
                                <div className="border-2 border-red-300 rounded-full p-2">
                                    <HiOutlineXMark className="text-red-300 text-5xl" />
                                </div>

                                <div className="space-y-2">
                                    <p className="text-2xl font-bold">
                                        Нэхэмжлэл татгалзах
                                    </p>
                                    <div className="space-y-0.5 text-content6">
                                        <p >Татгалзах шалтгаанаа оруулна уу.</p>
                                        <p>Илгээгч тал мэдэгдэл хүлээн авна.</p>
                                    </div>

                                </div>

                                <Textarea
                                    label="ТАТГАЛЗАХ ШАЛТГААН"
                                    placeholder="Шалтгаанаа энд бичнэ үү..."
                                    variant="bordered"
                                    labelPlacement="outside"
                                    className="w-full bg-white  focus:content1 focus:ring-0"
                                    classNames={{
                                        label: "text-gray-400 uppercase text-sm mb-1 ml-0 text-left",
                                    }}
                                />
                            </ModalBody>
                            <ModalFooter>
                                <Button color="default" onPress={onClose}>
                                    Болих
                                </Button>
                                <Button color="primary" onPress={() => {
                                    onClose();
                                }}>
                                    Татгалзах илгээх
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    )
}

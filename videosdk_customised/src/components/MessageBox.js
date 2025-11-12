import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";

const MessageBox = ({ message, isOpen, onClose, subTitleColor }) => {
  if (!isOpen) return null; // Don't render if popup is closed

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={onClose}>
        {/* Overlay */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        {/* Popup content */}
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-gray-750 rounded-lg p-5 w-80 text-center shadow-lg">
            <p
              className="text-base mb-4"
              style={{
                color: subTitleColor ? subTitleColor : "#9FA0A7",
              }}
            >
              {message}
            </p>
            <button
              className="rounded border border-white bg-transparent px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
              onClick={onClose}
            >
              OK
            </button>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default MessageBox;

 
"use client";
import React from "react";
import { motion } from "framer-motion";
import { FaQuestionCircle, FaTruck } from "react-icons/fa";
import { IoLocation } from "react-icons/io5";
import { MdOutlinePayment } from "react-icons/md";
import {
  containerVariants,
  itemVariants,
  iconContainerVariants,
  titleVariants,
  descriptionVariants,
} from "@/animations/methodsAnimations";

const Methods = () => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{
        once: true,
        amount: 0.2,
        margin: "-50px",
      }}
      className="bg-[#e7f6ff]"
    >
      <div className="max-w-[1200px] mx-auto p-10">
        <motion.div
          variants={containerVariants}
          className="flex flex-col md:flex-row md:items-center md:justify-between"
        >
          {/* Free Delivery */}
          <motion.div
            variants={itemVariants}
            whileHover="hover"
            className="flex flex-col items-center justify-center"
          >
            <motion.div
              variants={iconContainerVariants}
              whileHover="hover"
              className="w-[54px] h-[54px] bg-blue-600 rounded-full flex items-center justify-center"
            >
              <FaTruck size={20} className="text-white" />
            </motion.div>
            <motion.h6
              variants={titleVariants}
              className="text-sm my-3 uppercase"
            >
              Vận chuyển
            </motion.h6>
            <motion.p variants={descriptionVariants} className="text-[13px]">
              Nhanh & miễn phí vận chuyển
            </motion.p>
          </motion.div>

          {/* Easy Payment */}
          <motion.div
            variants={itemVariants}
            whileHover="hover"
            className="flex flex-col items-center justify-center"
          >
            <motion.div
              variants={iconContainerVariants}
              whileHover="hover"
              className="w-[54px] h-[54px] bg-blue-600 rounded-full flex items-center justify-center"
            >
              <MdOutlinePayment size={20} className="text-white" />
            </motion.div>
            <motion.h6
              variants={titleVariants}
              className="text-sm my-3 uppercase"
            >
              Thanh toán dễ dàng
            </motion.h6>
            <motion.p variants={descriptionVariants} className="text-[13px]">
              Đa dạng phương thức thanh toán
            </motion.p>
          </motion.div>

          {/* Track Order */}
          <motion.div
            variants={itemVariants}
            whileHover="hover"
            className="flex flex-col items-center justify-center"
          >
            <motion.div
              variants={iconContainerVariants}
              whileHover="hover"
              className="w-[54px] h-[54px] bg-blue-600 rounded-full flex items-center justify-center"
            >
              <IoLocation size={20} className="text-white" />
            </motion.div>
            <motion.h6
              variants={titleVariants}
              className="text-sm my-3 uppercase"
            >
              Theo dõi đơn hàng
            </motion.h6>
            <motion.p variants={descriptionVariants} className="text-[13px]">
              Theo dõi đơn hàng theo thời gian thực
            </motion.p>
          </motion.div>

          {/* Have Questions? */}
          <motion.div
            variants={itemVariants}
            whileHover="hover"
            className="flex flex-col items-center justify-center"
          >
            <motion.div
              variants={iconContainerVariants}
              whileHover="hover"
              className="w-[54px] h-[54px] bg-blue-600 rounded-full flex items-center justify-center"
            >
              <FaQuestionCircle size={20} className="text-white" />
            </motion.div>
            <motion.h6
              variants={titleVariants}
              className="text-sm my-3 uppercase"
            >
              Bạn muốn giải đáp?
            </motion.h6>
            <motion.p variants={descriptionVariants} className="text-[13px]">
              Chúng tôi ở đây để giúp bạn
            </motion.p>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Methods;

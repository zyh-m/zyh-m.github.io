---
title: An Automatic Method of Information Extraction From 2D Floorplans
collection: talks
type: Conference
permalink: /talks/2022-conference-3
venue: International Conference on Construction Applications of Virtual Reality (CONVR)
date: 2022-11-16
location: Seoul, South Korea
excerpt: The 2D floorplan can provide lots of useful information such as geometric information related to the design of spaces and text information related to the annotations. ...
thumbnail: /images/convr2022_1.png
thumbnail_alt: Figure from the CONVR 2022 presentation.
---

The 2D floorplan can provide lots of useful information such as geometric information related to the design of spaces and text information related to the annotations. Manually extracting information from 2D floorplans is normally time-consuming and error-prone. To address this issue, there have been studies using different kinds of machine learning-based recognition methods. However, these methods are normally applied on high-quality floorplans with little noise. The results are not good enough when it comes to floorplans with only hardcopy or image formats. Additionally, the training process requires a large quantity of data and a long training time. An automatic approach is proposed in this paper to help extract geometric parameters and text information from 2D floorplans. Firstly, the floorplan is denoised by eliminating the grid lines. Next, the geometric information is extracted based on the segmentation of spaces in the floorplan using morphology operations. The text information is recognized from the annotations in each space using the OCR algorithm. Finally, the geometric parameters of the segmented rooms are estimated with an average accuracy of 92.18%. The text information contained in each room can also be successfully extracted with an accuracy of 93.61%. The proposed method can be applied to automatically extract useful information from 2D floorplans with high accuracy.
![image](/images/convr2022_1.png)
![image](/images/convr2022_2.png)
![image](/images/convr2022_3.png)
![image](/images/convr2022_4.png)
